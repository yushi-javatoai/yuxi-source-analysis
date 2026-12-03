export interface LinkRef {
  label: string;
  route: string;
}

export interface KeyPath {
  path: string;
  note: string;
}

export interface RepoInfo {
  url: string;
  commit: string;
  commitUrl: string;
  blobBase: string;
  version: string;
  license: string;
  analyzedAt: string;
}

export interface Metric {
  key: string;
  label: string;
  unit: string;
  detail: string;
}

export interface Highlight {
  title: string;
  text: string;
  route: string;
}

export interface LessonStation {
  title: string;
  paragraphs: string[];
  points?: string[];
  callout?: { label: string; text: string };
  figure?: { src: string; alt: string; caption: string };
}

export interface LessonQuiz {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LessonData {
  number: string;
  volume: string;
  volumeTitle: string;
  minutes: number;
  level: string;
  openingQuestion: string;
  think: { prompt: string; reveal: string };
  goals: string[];
  stations: LessonStation[];
  mistakes: { wrong: string; right: string }[];
  quiz: LessonQuiz[];
  takeaway: string;
  learned: string[];
  nextQuestion: string;
}

export interface CourseMethodStep {
  num: string;
  title: string;
  text: string;
}

export interface CourseData {
  title: string;
  subtitle: string;
  method: CourseMethodStep[];
  quote: string;
  mapIntro: string;
}

export interface LayerHint {
  id: string;
  index: string;
  label: string;
  text: string;
}

export interface SiteData {
  name: string;
  cnName: string;
  positioning: string;
  tagline: string;
  summary: string;
  repo: RepoInfo;
  highlights: Highlight[];
  metrics: Metric[];
  stack: { name: string; role: string; group: string }[];
  layersHint: LayerHint[];
  principles: string[];
  course: CourseData;
  counts: {
    domains: number;
    pyFiles: number;
    pyLines: number;
    vueFiles: number;
    mdDocs: number;
    composeServices: number;
    screenshots: number;
  };
  composeServiceNames: string[];
  charts: {
    codeByLayer: { name: string; value: number; files: number }[];
    fileMix: { name: string; value: number; unit: string }[];
  };
}

export interface ModuleDoc {
  path: string;
  title: string;
}

export interface ModuleData {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  layer: string;
  tagline: string;
  responsibility: string[];
  keyPaths: KeyPath[];
  upstream: LinkRef[];
  downstream: LinkRef[];
  designPoints: string[];
  invariants: string[];
  flowIds: string[];
  mediaIds: string[];
  docs: ModuleDoc[];
  concepts: string[];
  lesson: LessonData;
}

export interface FlowStep {
  order: number;
  actor: string;
  title: string;
  detail: string;
  paths: string[];
}

export interface FlowData {
  id: string;
  title: string;
  scenario: string;
  summary: string;
  relatedModules: string[];
  steps: FlowStep[];
  lesson: LessonData;
}

export interface ArchLayer {
  id: string;
  index: string;
  label: string;
  description: string;
  y: number;
  height: number;
}

export interface ArchNode {
  id: string;
  layer: string;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  moduleId: string | null;
  paths: string[];
  deps: string[];
}

export interface ArchEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  kind: string;
}

export interface ArchitectureData {
  canvas: { width: number; height: number };
  layers: ArchLayer[];
  nodes: ArchNode[];
  edges: ArchEdge[];
  lesson: LessonData;
}

export interface TreeNode {
  name: string;
  path: string;
  type: 'dir' | 'file';
  note?: string;
  count?: number;
  children?: TreeNode[];
}

export interface TreeData {
  roots: TreeNode[];
  keyPathCount: number;
}

export interface MediaItem {
  id: string;
  title: string;
  description: string;
  note: string;
  source: string;
  modules: string[];
  full: string;
  thumb: string;
  width: number;
  height: number;
}

export interface MediaGroup {
  id: string;
  title: string;
  intro: string;
  moduleIds: string[];
  items: MediaItem[];
}

export interface MediaData {
  credit: string;
  readmeUrl: string;
  baseUrl: string;
  groups: MediaGroup[];
}

export interface SearchEntry {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  keywords: string[];
  text: string;
  route: string;
  score?: number;
}

export interface SearchResult {
  query: string;
  results: SearchEntry[];
}
