import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const YUXI = process.env.YUXI_REPO || 'D:/agent_sourcecode_workspace/Yuxi';
const DATA = path.join(ROOT, 'public', 'data');
const DIST = path.join(ROOT, 'dist');
const mode = process.argv.includes('--dist') ? 'dist' : process.argv.includes('--prebuild') ? 'prebuild' : 'all';

let failures = 0;
function ok(message) {
  console.log(`  ✓ ${message}`);
}
function fail(message) {
  failures += 1;
  console.error(`  ✗ ${message}`);
}
function assert(condition, message) {
  condition ? ok(message) : fail(message);
}
function load(name) {
  const file = path.join(DATA, name);
  if (!fs.existsSync(file)) {
    fail(`缺少 ${name}`);
    return null;
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

console.log(`\n[check:${mode}] 数据与素材`);
const site = load('site.json');
const modules = load('modules.json');
const flows = load('flows.json');
const architecture = load('architecture.json');
const tree = load('tree.json');
const search = load('search-index.json');
const media = load('media.json');

if (site && modules && flows && architecture && tree && search && media) {
  assert(modules.length === 8, '8 个核心模块');
  assert(flows.length === 4, '4 条关键流程');
  const lessons = [...modules.map((item) => item.lesson), ...flows.map((item) => item.lesson), architecture.lesson].filter(Boolean);
  assert(lessons.length === 13, `13 节课程内容（实际 ${lessons.length}）`);
  assert(lessons.every((lesson) => lesson.stations?.length >= 3), '每课至少 3 个站点');
  assert(lessons.every((lesson) => lesson.quiz?.length >= 2), '每课至少 2 道自测题');
  assert(lessons.every((lesson) => lesson.goals?.length >= 2), '每课有学习目标');
  assert(search.some((entry) => entry.text.includes('Input 是事实')), '课程内容进入搜索索引');
  assert(media.groups.length === 6, '6 组产品实景');
  const mediaItems = media.groups.flatMap((group) => group.items);
  assert(mediaItems.length === 30, `30 张 README 截图（实际 ${mediaItems.length}）`);
  assert(search.length >= 100, `搜索索引 ≥100 条（实际 ${search.length}）`);
  assert(site.counts.pyFiles === 478, `Python 文件数 478（实际 ${site.counts.pyFiles}）`);
  assert(site.counts.vueFiles === 213, `Vue 组件 213（实际 ${site.counts.vueFiles}）`);
  assert(site.counts.mdDocs === 618, `文档 618（实际 ${site.counts.mdDocs}）`);
  assert(site.counts.composeServices === 14, `Compose 服务 14（实际 ${site.counts.composeServices}）`);
  assert(site.repo.blobBase === 'https://github.com/xerrors/Yuxi/blob/b5c46a20a/', '源码链接固定 commit');
  assert(architecture.nodes.length >= 20, `架构节点 ${architecture.nodes.length}`);
  assert(architecture.layers.length === 5, '5 层架构');
  assert(mediaItems.every((item) => item.full.startsWith('/media/readme/')), '截图使用本地路径');
  for (const item of mediaItems) {
    if (!fs.existsSync(path.join(ROOT, 'public', item.full))) fail(`缺少截图 ${item.full}`);
    if (!fs.existsSync(path.join(ROOT, 'public', item.thumb))) fail(`缺少缩略图 ${item.thumb}`);
    if (!(item.width > 0 && item.height > 0)) fail(`截图尺寸异常 ${item.id}`);
  }
  assert(mediaItems.every((item) => item.width > 0), '截图尺寸已记录');
  for (const name of ['architecture.svg', 'business-architecture.svg', 'hero.svg', 'yuxi-lockup-on-dark.svg', 'yuxi-lockup-on-light.svg']) {
    assert(fs.existsSync(path.join(ROOT, 'public', 'brand', name)), `品牌素材 ${name}`);
  }
  if (fs.existsSync(YUXI)) {
    const missing = [];
    for (const mod of modules) {
      for (const keyPath of mod.keyPaths) {
        if (!fs.existsSync(path.join(YUXI, keyPath.path))) missing.push(`${mod.id} → ${keyPath.path}`);
      }
    }
    assert(missing.length === 0, missing.length ? `关键路径缺失：${missing.slice(0, 5).join('; ')}` : '全部关键源码路径存在');
  } else {
    console.warn('  ! 未找到 Yuxi 仓库，跳过关键路径存在性检查');
  }
}

if (mode !== 'prebuild') {
  console.log('\n[check:dist] 构建产物');
  assert(fs.existsSync(path.join(DIST, 'index.html')), 'dist/index.html');
  for (const name of ['site', 'modules', 'flows', 'architecture', 'tree', 'media', 'search-index']) {
    assert(fs.existsSync(path.join(DIST, 'data', `${name}.json`)), `dist/data/${name}.json`);
  }
  if (media) {
    const mediaItems = media.groups.flatMap((group) => group.items);
    const missing = mediaItems.filter((item) => !fs.existsSync(path.join(DIST, item.full.replace(/^\//, ''))));
    assert(missing.length === 0, `dist 截图 ${mediaItems.length} 张${missing.length ? `（缺失 ${missing.length}）` : ''}`);
  }
}

if (failures) {
  console.error(`\n检查失败：${failures} 项`);
  process.exit(1);
}
console.log('\n检查通过');
