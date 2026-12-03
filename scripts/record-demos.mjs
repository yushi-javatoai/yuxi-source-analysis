import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import gifenc from 'gifenc';

const { GIFEncoder, quantize, applyPalette } = gifenc;
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = path.join(ROOT, 'docs', 'assets');
const VIEWPORT = { width: 1280, height: 900 };
const GIF_WIDTH = 960;
const MAX_FRAMES = 60;
const MIN_FRAME_GAP = 95;

async function launch() {
  for (const channel of [process.env.PW_CHANNEL, 'msedge', 'chrome'].filter(Boolean)) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (error) {
      console.warn(`launch ${channel} failed: ${error.message}`);
    }
  }
  return chromium.launch({ headless: true });
}

async function encodeGif(frames, output) {
  const paletteFrames = frames.filter((_, index) => index % 4 === 0).slice(0, 12);
  const combined = Buffer.concat(paletteFrames.map((frame) => Buffer.from(frame.rgba)));
  const palette = quantize(new Uint8Array(combined), 80);

  const gif = GIFEncoder();
  for (let index = 0; index < frames.length; index += 1) {
    const frame = frames[index];
    const indexed = applyPalette(new Uint8Array(frame.rgba), palette);
    const options = index === 0 ? { palette, delay: frame.delay } : { delay: frame.delay };
    gif.writeFrame(indexed, frame.width, frame.height, options);
  }
  gif.finish();
  await fsp.writeFile(output, gif.bytes());
  const size = fs.statSync(output).size;
  console.log(`  → ${path.relative(ROOT, output)} · ${frames.length} 帧 · ${(size / 1024 / 1024).toFixed(2)} MB`);
}

async function capture(browser, name, route, actions) {
  console.log(`\nrecord ${name} (${route})`);
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.evaluate(() => document.fonts.ready);

  const cdp = await context.newCDPSession(page);
  const rawFrames = [];
  cdp.on('Page.screencastFrame', (event) => {
    rawFrames.push({ data: event.data, t: event.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 90,
    maxWidth: VIEWPORT.width,
    maxHeight: VIEWPORT.height,
  });
  await page.waitForTimeout(350);

  await actions(page);
  await page.waitForTimeout(700);
  await cdp.send('Page.stopScreencast');
  await context.close();

  const frames = [];
  for (const raw of rawFrames) {
    const { data, info } = await sharp(Buffer.from(raw.data, 'base64'))
      .resize({ width: GIF_WIDTH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const hash = crypto.createHash('md5').update(data).digest('hex');
    const previous = frames[frames.length - 1];
    if (previous && previous.hash === hash) continue;
    frames.push({ rgba: data, width: info.width, height: info.height, t: raw.t, hash });
  }

  for (let index = 0; index < frames.length; index += 1) {
    const next = frames[index + 1];
    const delay = next ? Math.round((next.t - frames[index].t) * 1000) : 600;
    frames[index].delay = Math.max(40, Math.min(450, delay));
  }

  if (frames.length < 8) throw new Error(`${name} 帧数不足：${frames.length}`);

  const sampled = [];
  let lastTime = -Infinity;
  for (const frame of frames) {
    if (!sampled.length || (frame.t - lastTime) * 1000 >= MIN_FRAME_GAP) {
      sampled.push(frame);
      lastTime = frame.t;
    }
  }
  if (sampled[sampled.length - 1] !== frames[frames.length - 1]) sampled.push(frames[frames.length - 1]);

  const finalFrames = sampled.length > MAX_FRAMES
    ? sampled.filter((_, index) => index % Math.ceil(sampled.length / MAX_FRAMES) === 0 || index === sampled.length - 1)
    : sampled;

  for (let index = 0; index < finalFrames.length; index += 1) {
    const next = finalFrames[index + 1];
    const delay = next ? Math.round((next.t - finalFrames[index].t) * 1000) : 600;
    finalFrames[index].delay = Math.max(50, Math.min(450, delay));
  }

  await encodeGif(finalFrames, path.join(OUT, `${name}.gif`));
}

async function main() {
  await fsp.mkdir(OUT, { recursive: true });
  const browser = await launch();

  await capture(browser, 'demo-architecture', '/architecture', async (page) => {
    await page.locator('.graph-panel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.mouse.move(620, 480);
    await page.mouse.wheel(0, -140);
    await page.waitForTimeout(550);
    await page.mouse.wheel(0, 70);
    await page.waitForTimeout(450);
    const node = page.locator('.service-node').filter({ hasText: 'Input / Turn / Run / Runtime' }).first();
    await node.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const box = await node.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
      await page.waitForTimeout(250);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    } else {
      await node.click();
    }
    await page.waitForTimeout(1000);
  });

  await capture(browser, 'demo-lesson', '/modules/agent-runtime', async (page) => {
    const think = page.getByRole('button', { name: '我想好了，看答案' });
    await think.click();
    await page.waitForTimeout(650);
    await page.locator('.quiz-card').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(550);
    await page.locator('.quiz-option').nth(2).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: '提交答案' }).first().click();
    await page.waitForTimeout(1100);
  });

  await capture(browser, 'demo-search', '/', async (page) => {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(550);
    await page.keyboard.type('runner', { delay: 95 });
    await page.waitForTimeout(650);
    const action = page.locator('.mantine-Spotlight-action').first();
    await action.hover();
    await page.waitForTimeout(250);
    await action.click();
    await page.waitForTimeout(1300);
  });


  await browser.close();
  console.log('\n完成：docs/assets/*.gif');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
