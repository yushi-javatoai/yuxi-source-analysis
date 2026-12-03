import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const YUXI = process.env.YUXI_REPO || 'D:/agent_sourcecode_workspace/Yuxi';
const DATA = path.join(ROOT, 'public', 'data');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const site = readJson(path.join(ROOT, 'data', 'curated', 'site.json'));
const modules = readJson(path.join(ROOT, 'data', 'curated', 'modules.json'));
const flows = readJson(path.join(ROOT, 'data', 'curated', 'flows.json'));
const architecture = readJson(path.join(ROOT, 'data', 'curated', 'architecture.json'));
const concepts = readJson(path.join(ROOT, 'data', 'curated', 'concepts.json'));
const gallery = readJson(path.join(ROOT, 'data', 'curated', 'gallery.json'));
const lessons = {
  ...readJson(path.join(ROOT, 'data', 'curated', 'lessons-core.json')),
  ...readJson(path.join(ROOT, 'data', 'curated', 'lessons-runtime.json'))
};
const lessonIds = ['architecture', ...modules.map((item) => item.id), ...flows.map((item) => item.id)];
const missingLessons = lessonIds.filter((id) => !lessons[id]);
if (missingLessons.length) throw new Error(`缺少课程内容: ${missingLessons.join(', ')}`);
if (lessonIds.length !== 13) throw new Error(`课程数量应为 13，实际 ${lessonIds.length}`);

function walk(dir, filter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__pycache__' || entry.name === 'node_modules') continue;
      out.push(...walk(full, filter));
    } else if (filter(full)) {
      out.push(full);
    }
  }
  return out;
}

const toPosix = (value) => value.split(path.sep).join('/');

function countLines(files) {
  return files.reduce((sum, file) => {
    const content = fs.readFileSync(file, 'utf8');
    return sum + content.split('\n').length - 1;
  }, 0);
}

function parseComposeServices() {
  const file = path.join(YUXI, 'docker-compose.yml');
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const services = [];
  let inServices = false;
  for (const line of lines) {
    if (/^services:\s*$/.test(line)) {
      inServices = true;
      continue;
    }
    if (inServices) {
      if (/^\S/.test(line) && line.trim()) break;
      const match = line.match(/^ {2}([a-zA-Z0-9_-]+):\s*$/);
      if (match) services.push(match[1]);
    }
  }
  return services;
}

const pyYuxi = walk(path.join(YUXI, 'backend', 'yuxi'), (file) => file.endsWith('.py'));
const vueFiles = walk(path.join(YUXI, 'frontend', 'src'), (file) => file.endsWith('.vue'));
const mdFiles = walk(path.join(YUXI, 'docs'), (file) => file.endsWith('.md'));
const layers = ['api', 'bootstrap', 'infrastructure', 'migrations', 'modules', 'shared', 'workers', 'sandbox_runner'];
const layerStats = layers.map((layer) => {
  const files = pyYuxi.filter((file) => toPosix(file).includes(`/backend/yuxi/${layer}/`));
  return { name: layer, value: countLines(files), files: files.length };
});
const composeServices = parseComposeServices();
const domainDirs = fs.readdirSync(path.join(YUXI, 'backend', 'yuxi', 'modules'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('__'))
  .map((entry) => entry.name);

const dirNotes = {
  'backend/yuxi/api': 'HTTP 适配层：路由、SSE、上传与身份依赖',
  'backend/yuxi/api/routers': '按业务域注册的 HTTP 路由',
  'backend/yuxi/api/routers/public_v1': 'Public API 与 ActorScope 身份适配',
  'backend/yuxi/bootstrap': '启动装配：API、worker、app-init 与能力开关',
  'backend/yuxi/infrastructure': '技术连接：数据库、缓存、对象、图谱与解析引擎',
  'backend/yuxi/infrastructure/postgres': '业务 session 与 LangGraph checkpoint pool',
  'backend/yuxi/infrastructure/document_parsing': '文档解析引擎与 Markdown 产物',
  'backend/yuxi/migrations': 'DDL 与空库 Schema 基线',
  'backend/yuxi/modules': '9 个业务域，用例在 services、查询在 repositories',
  'backend/yuxi/shared': '不依赖业务域与 HTTP 的小型公共契约',
  'backend/yuxi/workers': 'ARQ worker：Run 与后台作业执行',
  'backend/yuxi/sandbox_runner': '唯一持有 Docker socket 的沙盒进程',
  'frontend/src': 'Vue 3 应用：app / pages / modules / shared / apis',
  'frontend/src/app': '应用挂载、主题与根 RouterView',
  'frontend/src/pages': '路由适配与页面装配',
  'frontend/src/modules': '按业务域组织的前端模块',
  'frontend/src/modules/session': '会话编排、Input 排队、Thread SSE 与审批',
  'frontend/src/modules/knowledge': '知识库管理工作台',
  'frontend/src/modules/extensions': 'Skills / MCP / 工具管理界面',
  'frontend/src/modules/workspace': '工作区与文件预览',
  'frontend/src/shared': '通用界面、工具与主题状态',
  'frontend/src/apis': '集中 HTTP 边界与鉴权',
  'packages/yuxi-cli': 'Public v1 CLI（Node ≥22，commander）',
  'packages/agent-demo': 'Public API 对话演示客户端',
  docs: '618 篇设计与机制文档',
  'docs/mechanisms': '机制文档：运行时、队列、知识库、MCP、沙盒',
  'docs/agents': 'Agent 开发与协作指南',
  'docs/advanced': '部署、解析、沙盒与 abridge 接入',
  'docs/develop-guides': '开发决策、审计与发布记录',
  docker: '镜像与运行环境定义',
  'backend/yuxi/modules/agents': 'Input / Turn / Run、调度、runtime 与 sandbox',
  'backend/yuxi/modules/knowledge': '知识库、检索、图谱、评估与知识 MCP',
  'backend/yuxi/modules/extensions': '工具、MCP、Skills、插件与 web 能力',
  'backend/yuxi/modules/identity': '用户、部门、权限、凭据与 OIDC',
  'backend/yuxi/modules/workspace': 'Workdir、no-follow 文件操作与用量',
  'backend/yuxi/modules/background_jobs': '后台作业登记、dispatch 与 registry',
  'backend/yuxi/modules/system': '系统配置、Dashboard 与共享资源治理',
  'backend/yuxi/modules/models': '模型适配与供应商配置',
  'backend/yuxi/modules/documents': '解析配置与资源发布'
};

const moduleByDomain = new Map(modules.map((mod) => [mod.id, mod]).filter(([id]) => id !== 'data-infra'));
const domainModule = {
  agents: 'agent-runtime',
  knowledge: 'knowledge',
  extensions: 'extensions',
  identity: 'identity',
  workspace: 'workspace',
  background_jobs: 'background-jobs',
  models: 'data-infra',
  documents: 'data-infra',
  system: 'data-infra'
};

function noteFor(rel) {
  if (dirNotes[rel]) return dirNotes[rel];
  const parts = rel.split('/');
  if (parts[0] === 'backend' && parts[1] === 'yuxi' && parts[2] === 'modules' && parts.length >= 4) {
    const domain = parts[3];
    const mod = moduleByDomain.get(domainModule[domain] || '');
    if (parts.length === 4 && mod) return `${mod.title} · ${mod.subtitle}`;
    if (parts.length === 5) return `${mod ? mod.title : domain} 的 ${parts[4]} 层`;
  }
  return undefined;
}

const fileKeep = /\.(py|ts|tsx|js|vue|json|md|yml|yaml|toml|sh|mjs)$/;
const rootSpecs = [
  { rel: 'backend', depth: 1, dirsOnly: false },
  { rel: 'backend/yuxi', depth: 3, dirsOnly: true },
  { rel: 'frontend/src', depth: 3, dirsOnly: true },
  { rel: 'packages', depth: 2, dirsOnly: true },
  { rel: 'docs', depth: 2, dirsOnly: false },
  { rel: 'docker', depth: 2, dirsOnly: false }
];

function buildNode(rel, depth, dirsOnly, specDepth) {
  const full = path.join(YUXI, rel);
  const stat = fs.statSync(full);
  const node = { name: path.basename(rel), path: rel, type: stat.isDirectory() ? 'dir' : 'file' };
  const note = noteFor(rel);
  if (note) node.note = note;
  if (stat.isDirectory()) {
    if (depth < specDepth) {
      const entries = fs.readdirSync(full, { withFileTypes: true })
        .filter((entry) => entry.name !== '__pycache__' && entry.name !== 'node_modules' && !entry.name.startsWith('.'))
        .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
      const children = [];
      for (const entry of entries) {
        if (entry.isFile() && (!fileKeep.test(entry.name) || dirsOnly)) {
          if (!['README.md', 'pyproject.toml', 'package.json', 'main.py', 'Makefile'].includes(entry.name)) continue;
        }
        if (entry.isDirectory() && entry.name === '__init__.py') continue;
        children.push(buildNode(`${rel}/${entry.name}`, depth + 1, dirsOnly, specDepth));
      }
      node.children = children;
    }
    node.count = fs.readdirSync(full).filter((name) => !name.startsWith('__')).length;
  }
  return node;
}

const treeRoots = rootSpecs.map((spec) => buildNode(spec.rel, 0, spec.dirsOnly, spec.depth));
treeRoots.push(
  { name: 'ARCHITECTURE.md', path: 'ARCHITECTURE.md', type: 'file', note: '系统边界的代码地图与架构不变量' },
  { name: 'README.md', path: 'README.md', type: 'file', note: '产品定位、能力展示与快速启动' },
  { name: 'docker-compose.yml', path: 'docker-compose.yml', type: 'file', note: `${composeServices.length} 个服务的开发拓扑` }
);

function flatten(nodes, out = []) {
  for (const node of nodes) {
    out.push(node);
    if (node.children) flatten(node.children, out);
  }
  return out;
}

const treeFlat = flatten(treeRoots);
const treeIndex = new Map(treeFlat.map((node) => [node.path, node]));
let inserted = 0;
for (const mod of modules) {
  for (const keyPath of mod.keyPaths) {
    if (treeIndex.has(keyPath.path)) continue;
    const full = path.join(YUXI, keyPath.path);
    if (!fs.existsSync(full)) throw new Error(`关键路径不存在: ${mod.id} → ${keyPath.path}`);
    const parentRel = path.posix.dirname(keyPath.path);
    const parent = treeIndex.get(parentRel);
    const leaf = {
      name: path.posix.basename(keyPath.path),
      path: keyPath.path,
      type: fs.statSync(full).isDirectory() ? 'dir' : 'file',
      note: keyPath.note
    };
    if (parent) {
      parent.children = parent.children || [];
      parent.children.push(leaf);
      inserted += 1;
    } else {
      treeRoots.push(leaf);
      inserted += 1;
    }
    treeFlat.push(leaf);
  }
}

for (const mod of modules) {
  for (const keyPath of mod.keyPaths) {
    if (!fs.existsSync(path.join(YUXI, keyPath.path))) {
      throw new Error(`关键路径不存在: ${mod.id} → ${keyPath.path}`);
    }
  }
}

const moduleTitle = new Map(modules.map((mod) => [mod.id, mod.title]));
const lessonText = (lesson) => [
  lesson.openingQuestion,
  lesson.takeaway,
  ...lesson.goals,
  ...lesson.learned,
  ...lesson.stations.flatMap((station) => [station.title, ...station.paragraphs]),
  ...lesson.quiz.map((item) => `${item.question} ${item.explain}`)
].join(' ');
const search = [];
for (const mod of modules) {
  search.push({
    id: `module:${mod.id}`,
    type: 'module',
    title: mod.title,
    subtitle: mod.subtitle,
    keywords: [mod.tagline, ...mod.concepts, ...lessons[mod.id].learned.slice(0, 2)],
    text: [mod.subtitle, mod.tagline, ...mod.responsibility, ...mod.designPoints, lessonText(lessons[mod.id])].join(' '),
    route: `/modules/${mod.id}`
  });
  for (const keyPath of mod.keyPaths) {
    search.push({
      id: `path:${mod.id}:${keyPath.path}`,
      type: 'path',
      title: keyPath.path,
      subtitle: `${moduleTitle.get(mod.id)} · ${keyPath.note}`,
      keywords: [keyPath.note, mod.title],
      text: `${keyPath.path} ${keyPath.note}`,
      route: `/source-tree?path=${encodeURIComponent(keyPath.path)}`
    });
  }
  for (const doc of mod.docs) {
    search.push({
      id: `doc:${mod.id}:${doc.path}`,
      type: 'doc',
      title: doc.path,
      subtitle: `${moduleTitle.get(mod.id)} · ${doc.title}`,
      keywords: [doc.title],
      text: `${doc.path} ${doc.title}`,
      route: `/modules/${mod.id}`
    });
  }
}
for (const flow of flows) {
  search.push({
    id: `flow:${flow.id}`,
    type: 'flow',
    title: flow.title,
    subtitle: lessons[flow.id]?.openingQuestion ?? flow.scenario,
    keywords: flow.relatedModules.map((id) => moduleTitle.get(id) || id),
    text: [flow.summary, ...flow.steps.map((step) => `${step.title} ${step.detail}`), lessonText(lessons[flow.id])].join(' '),
    route: `/flows/${flow.id}`
  });
  for (const step of flow.steps) {
    search.push({
      id: `step:${flow.id}:${step.order}`,
      type: 'flow',
      title: `${flow.title} · ${step.title}`,
      subtitle: step.actor,
      keywords: step.paths,
      text: step.detail,
      route: `/flows/${flow.id}#step-${step.order}`
    });
  }
}
for (const concept of concepts) {
  search.push({
    id: `concept:${concept.id}`,
    type: 'concept',
    title: concept.term,
    subtitle: concept.definition,
    keywords: concept.path ? [concept.path] : [],
    text: `${concept.term} ${concept.definition}`,
    route: concept.path ? `/source-tree?path=${encodeURIComponent(concept.path)}` : '/architecture'
  });
}
for (const group of gallery.groups) {
  for (const item of group.items) {
    search.push({
      id: `media:${item.id}`,
      type: 'media',
      title: item.title,
      subtitle: group.title,
      keywords: item.modules.map((id) => moduleTitle.get(id) || id),
      text: `${item.description} ${item.note}`,
      route: `/showcase#${item.id}`
    });
  }
}
for (const node of treeFlat.filter((entry) => entry.type === 'dir' && entry.note)) {
  search.push({
    id: `tree:${node.path}`,
    type: 'tree',
    title: node.path,
    subtitle: node.note,
    keywords: node.note.split(/[·/]/),
    text: `${node.path} ${node.note}`,
    route: `/source-tree?path=${encodeURIComponent(node.path)}`
  });
}

const counts = {
  domains: domainDirs.length,
  pyFiles: pyYuxi.length,
  pyLines: countLines(pyYuxi),
  vueFiles: vueFiles.length,
  mdDocs: mdFiles.length,
  composeServices: composeServices.length,
  screenshots: gallery.groups.reduce((sum, group) => sum + group.items.length, 0)
};

const siteOut = {
  ...site,
  counts,
  composeServiceNames: composeServices,
  charts: {
    codeByLayer: layerStats.filter((entry) => entry.value > 0),
    fileMix: [
      { name: 'Python', value: pyYuxi.length, unit: '文件' },
      { name: 'Vue', value: vueFiles.length, unit: '组件' },
      { name: 'Markdown', value: mdFiles.length, unit: '文档' }
    ]
  }
};

await fsp.mkdir(DATA, { recursive: true });
const outputs = {
  'site.json': siteOut,
  'modules.json': modules.map((item) => ({ ...item, lesson: lessons[item.id] })),
  'flows.json': flows.map((item) => ({ ...item, lesson: lessons[item.id] })),
  'architecture.json': { ...architecture, lesson: lessons.architecture },
  'tree.json': { roots: treeRoots, keyPathCount: inserted },
  'search-index.json': search
};
for (const [name, value] of Object.entries(outputs)) {
  await fsp.writeFile(path.join(DATA, name), JSON.stringify(value, null, 2));
}

const mediaFile = path.join(DATA, 'media.json');
if (!fs.existsSync(mediaFile)) {
  throw new Error('缺少 public/data/media.json，请先运行 npm run data:fetch');
}

console.log(`统计：${counts.pyFiles} py / ${counts.pyLines} 行；${counts.vueFiles} Vue；${counts.mdDocs} docs；${counts.composeServices} compose；${counts.screenshots} 截图`);
console.log(`搜索索引：${search.length} 条；树节点：${treeFlat.length}（插入关键路径 ${inserted}）`);
console.log(`输出：${Object.keys(outputs).join(', ')}`);
