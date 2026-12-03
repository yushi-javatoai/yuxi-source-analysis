import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const YUXI = process.env.YUXI_REPO || 'D:/agent_sourcecode_workspace/Yuxi';
const OUT = path.join(ROOT, 'public', 'media', 'readme');
const BRAND = path.join(ROOT, 'public', 'brand');
const DATA = path.join(ROOT, 'public', 'data');
const TMP = path.join(ROOT, '.tmp-media');

const gallery = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'curated', 'gallery.json'), 'utf8'));

const svgAssets = [
  { from: '.github/media/hero.svg', to: 'hero.svg' },
  { from: '.github/media/architecture.svg', to: 'architecture.svg' },
  { from: '.github/media/business-architecture.svg', to: 'business-architecture.svg' },
  { from: 'docs/public/home/yuxi-lockup-on-dark.svg', to: 'yuxi-lockup-on-dark.svg' },
  { from: 'docs/public/home/yuxi-lockup-on-light.svg', to: 'yuxi-lockup-on-light.svg' },
  { from: 'docs/public/favicon.svg', to: 'favicon.svg' }
];

async function download(url, dest) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await fsp.writeFile(dest, buf);
      return buf;
    } catch (error) {
      last = error;
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }
  throw new Error(`下载失败 ${url}: ${last?.message}`);
}

async function main() {
  await fsp.mkdir(OUT, { recursive: true });
  await fsp.mkdir(BRAND, { recursive: true });
  await fsp.mkdir(DATA, { recursive: true });
  await fsp.mkdir(TMP, { recursive: true });

  const items = gallery.groups.flatMap((group) => group.items);
  const result = [];
  const queue = [...items];

  async function worker() {
    while (queue.length) {
      const item = queue.shift();
      if (!item) break;
      const remote = `${gallery.baseUrl}${item.source}`;
      const tmp = path.join(TMP, item.source);
      if (!fs.existsSync(tmp)) {
        await download(remote, tmp);
      }
      const image = sharp(tmp);
      const meta = await image.metadata();
      const full = path.join(OUT, `${item.id}.webp`);
      const thumb = path.join(OUT, `${item.id}-thumb.webp`);
      const fullInfo = await sharp(tmp)
        .resize({ width: 1440, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(full);
      await sharp(tmp)
        .resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(thumb);
      result.push({
        ...item,
        full: `/media/readme/${item.id}.webp`,
        thumb: `/media/readme/${item.id}-thumb.webp`,
        width: fullInfo.width,
        height: fullInfo.height,
        sourceWidth: meta.width,
        sourceHeight: meta.height
      });
      process.stdout.write(`✔ ${item.id} ${fullInfo.width}x${fullInfo.height}\n`);
    }
  }

  await Promise.all(Array.from({ length: 5 }, worker));

  const byId = new Map(result.map((item) => [item.id, item]));
  const output = {
    credit: gallery.credit,
    readmeUrl: gallery.readmeUrl,
    baseUrl: gallery.baseUrl,
    groups: gallery.groups.map((group) => ({
      id: group.id,
      title: group.title,
      intro: group.intro,
      moduleIds: group.moduleIds,
      items: group.items.map((item) => byId.get(item.id))
    }))
  };
  await fsp.writeFile(path.join(DATA, 'media.json'), JSON.stringify(output, null, 2));

  for (const asset of svgAssets) {
    const src = path.join(YUXI, asset.from);
    if (!fs.existsSync(src)) throw new Error(`缺少品牌素材: ${asset.from}`);
    await fsp.copyFile(src, path.join(BRAND, asset.to));
  }
  await fsp.copyFile(path.join(BRAND, 'favicon.svg'), path.join(ROOT, 'public', 'favicon.svg'));

  const total = result.length;
  const expected = items.length;
  if (total !== expected) throw new Error(`媒体数量不匹配: ${total}/${expected}`);
  console.log(`\n完成：${total} 张截图 → public/media/readme（WebP），品牌 SVG → public/brand`);
  await fsp.rm(TMP, { recursive: true, force: true });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
