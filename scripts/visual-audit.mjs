import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = path.join(ROOT, 'artifacts');
const failures = [];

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

async function waitImages(page) {
  await page
    .waitForFunction(
      () =>
        Array.from(document.images)
          .filter((img) => {
            const box = img.getBoundingClientRect();
            return box.top < window.innerHeight && box.bottom > 0;
          })
          .every((img) => img.complete && img.naturalWidth > 0),
      { timeout: 8000 },
    )
    .catch(() => {});
}


async function smallText(page) {
  return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const text = (el.textContent || '').trim();
      if (!text || el.children.length > 0) continue;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const size = parseFloat(s.fontSize);
      if (size < 12) out.push(`${size}px ${el.className?.toString().slice(0, 30)} “${text.slice(0, 20)}”`);
    }
    return out;
  });
}

async function main() {
  await fsp.mkdir(OUT, { recursive: true });
  const browser = await launch();

  const shots = [
    { path: '/', name: 'overview', widths: [1600, 1440, 1024, 390] },
    { path: '/architecture', name: 'architecture', widths: [1440, 1024, 390] },
    { path: '/modules', name: 'modules', widths: [1440] },
    { path: '/modules/agent-runtime', name: 'module-agent-runtime', widths: [1440, 1024, 390] },
    { path: '/modules/knowledge', name: 'module-knowledge', widths: [1440] },
    { path: '/flows', name: 'flows', widths: [1440] },
    { path: '/flows/chat-roundtrip', name: 'flow-chat-roundtrip', widths: [1440, 390] },
    { path: '/showcase', name: 'showcase', widths: [1440, 1024, 390] },
    { path: '/showcase?group=knowledge', name: 'showcase-knowledge', widths: [1440] },
    { path: '/source-tree?path=backend/yuxi/modules/agents/services/runner.py', name: 'source-tree', widths: [1440, 390] },
  ];

  for (const shot of shots) {
    for (const width of shot.widths) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 960 }, deviceScaleFactor: 1 });
      const errors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(String(error)));
      const response = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      await waitImages(page);
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (!response || response.status() >= 400) failures.push(`${shot.path} HTTP ${response?.status()}`);
      if (overflow > 2) failures.push(`${shot.path}@${width} 横向溢出 ${overflow}px`);
      if (errors.length) failures.push(`${shot.path}@${width} 控制台错误：${errors[0]}`);
      await page.screenshot({ path: path.join(OUT, `${shot.name}-${width}.png`), fullPage: false });
      if (width === 1440) {
        const small = await smallText(page);
        if (small.length) failures.push(`${shot.path} 小于 12px 文本 ${small.length} 处：${small.slice(0, 2).join('; ')}`);
      }

      if (width === 1440 && shot.path === '/') {
        const typo = await page.evaluate(() => ({
          body: getComputedStyle(document.body).fontSize,
          h1: getComputedStyle(document.querySelector('.home-hero h1')).fontFamily,
          sidebar: document.querySelector('.site-navbar')?.getBoundingClientRect().width ?? 0,
          toc: Boolean(document.querySelector('.toc')),
          fontLoaded: document.fonts.check('16px AlimamaShuHeiTi'),
          content: document.querySelector('.page')?.getBoundingClientRect().width ?? 0,
        }));
        if (parseFloat(typo.body) < 16) failures.push(`正文字号 ${typo.body} < 16px`);
        if (!typo.h1.includes('Alimama')) failures.push('标题未使用 AlimamaShuHeiTi');
        if (!typo.fontLoaded) failures.push('Alimama 字体未加载');
        if (typo.content < 700) failures.push(`正文版心过窄 ${typo.content}px`);
        await page.screenshot({ path: path.join(OUT, 'design-overview-full.png'), fullPage: true });
      }

      if (width === 1440 && shot.path === '/architecture') {
        await page.locator('.service-node').first().click();
        await page.getByText('节点详情').first().waitFor({ timeout: 5000 });
        await page.waitForTimeout(400);
        const drawerSmall = await smallText(page);
        if (drawerSmall.length) failures.push(`节点抽屉小于 12px 文本 ${drawerSmall.length} 处`);
        await page.screenshot({ path: path.join(OUT, 'architecture-drawer.png') });
        await page.keyboard.press('Escape');
        await page.getByRole('tab', { name: '官方架构图' }).click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(OUT, 'architecture-official.png') });
        await page.locator('.zoomable-image').click();
        await page.locator('.mantine-Modal-content img').first().waitFor({ timeout: 5000 });
        await page.waitForTimeout(500);
        const beforeZoom = await page.locator('.zoom-percent').innerText();
        await page.evaluate(() => {
          const el = document.querySelector('.zoom-viewport');
          el?.dispatchEvent(new WheelEvent('wheel', { deltaY: -320, ctrlKey: true, bubbles: true, cancelable: true }));
        });
        await page.waitForTimeout(300);
        const afterZoom = await page.locator('.zoom-percent').innerText();
        if (beforeZoom === afterZoom) failures.push('Ctrl+滚轮未缩放图片');
        await page.screenshot({ path: path.join(OUT, 'architecture-official-modal.png') });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }

      if (width === 1440 && shot.path === '/modules/agent-runtime') {
        const figure = page.locator('.image-zoom').first();
        if (await figure.count()) {
          await figure.scrollIntoViewIfNeeded();
          await figure.click();
          await page.locator('.mantine-Modal-content img').first().waitFor({ timeout: 5000 });
          await page.waitForTimeout(400);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
        } else {
          failures.push('课程示意图缺少可点击放大');
        }
        const think = page.getByRole('button', { name: '我想好了，看答案' });
        if (await think.count()) {
          await think.first().click();
          await page.waitForTimeout(300);
          const reveal = await page.locator('.think-reveal').count();
          if (!reveal) failures.push('想一想答案未展开');
        }
        await page.locator('.quiz-card').first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await page.locator('.quiz-option').nth(2).click();
        await page.getByRole('button', { name: '提交答案' }).first().click();
        await page.waitForTimeout(300);
        const quizResult = await page.locator('.quiz-result-label').first().innerText();
        if (!quizResult.includes('回答正确')) failures.push(`测验反馈异常：${quizResult}`);
        await page.screenshot({ path: path.join(OUT, 'lesson-quiz.png') });
        await page.locator('.lesson-footer').scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await page.getByRole('button', { name: '标记本课完成' }).first().click();
        await page.waitForTimeout(400);
        const progressText = await page.locator('.progress-head strong').first().innerText();
        if (!progressText.startsWith('1/')) failures.push(`完成进度未更新：${progressText}`);
        await page.reload({ waitUntil: 'networkidle' });
        await page.waitForTimeout(700);
        const persisted = await page.locator('.progress-head strong').first().innerText();
        if (!persisted.startsWith('1/')) failures.push(`进度未持久化：${persisted}`);
        await page.screenshot({ path: path.join(OUT, 'lesson-complete.png') });
      }

      if (width === 1440 && shot.path === '/') {
        const nodes = await page.locator('.volume-node').count();
        const rows = await page.locator('.course-list-row').count();
        if (nodes < 15) failures.push(`学习地图节点不足：${nodes}`);
        if (rows < 15) failures.push(`课程列表不足：${rows}`);
        await page.locator('#course-map').scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(OUT, 'landing-map.png') });
      }

      if (width === 1440 && shot.path === '/showcase') {
        await page.locator('.media-card').first().click();
        await page.locator('.lightbox-figure').waitFor({ timeout: 5000 });
        await page.waitForTimeout(600);
        const beforeLightboxZoom = await page.locator('.zoom-percent').innerText();
        await page.evaluate(() => {
          const el = document.querySelector('.zoom-viewport');
          el?.dispatchEvent(new WheelEvent('wheel', { deltaY: -320, ctrlKey: true, bubbles: true, cancelable: true }));
        });
        await page.waitForTimeout(300);
        const afterLightboxZoom = await page.locator('.zoom-percent').innerText();
        if (beforeLightboxZoom === afterLightboxZoom) failures.push('产品实景灯箱 Ctrl+滚轮未缩放');
        const modalSmall = await smallText(page);
        if (modalSmall.length) failures.push(`灯箱小于 12px 文本 ${modalSmall.length} 处`);
        await page.screenshot({ path: path.join(OUT, 'showcase-lightbox.png') });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        await page.keyboard.press('Control+k');
        await page.waitForTimeout(400);
        const search = page.getByPlaceholder('搜索模块、概念、源码路径、截图…');
        if (await search.count()) {
          await search.first().fill('runner');
          await page.waitForTimeout(500);
          const searchSmall = await smallText(page);
          if (searchSmall.length) failures.push(`搜索面板小于 12px 文本 ${searchSmall.length} 处`);
          await page.screenshot({ path: path.join(OUT, 'search-spotlight.png') });
          await page.keyboard.press('Escape');
        } else {
          failures.push('Spotlight 搜索框未出现');
        }
      }

      if (width === 390 && shot.path === '/') {
        await page.getByRole('button', { name: '打开导航' }).click();
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(OUT, 'mobile-drawer.png') });
      }
      await page.close();
    }
  }

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  await reduced.goto(`${BASE}/architecture`, { waitUntil: 'networkidle' });
  await reduced.screenshot({ path: path.join(OUT, 'architecture-reduced-motion.png') });
  await reduced.close();

  await browser.close();
  const audit = { base: BASE, when: new Date().toISOString(), failures, shots: shots.length };
  await fsp.writeFile(path.join(OUT, 'audit.json'), JSON.stringify(audit, null, 2));
  if (failures.length) {
    console.error('审计失败：');
    for (const failure of failures) console.error(' -', failure);
    process.exit(1);
  }
  console.log(`审计通过：${shots.length} 组页面，截图在 artifacts/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
