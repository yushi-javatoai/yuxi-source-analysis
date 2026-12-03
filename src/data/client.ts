import type {
  ArchitectureData,
  FlowData,
  MediaData,
  ModuleData,
  SearchEntry,
  SearchResult,
  SiteData,
  TreeData,
} from './types';
import { searchIndex } from './search';

const staticMode = __DATA_SOURCE__ === 'static';
const cache = new Map<string, Promise<unknown>>();

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return (await response.json()) as T;
}

function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, loader());
  return cache.get(key) as Promise<T>;
}

function staticData<T>(name: string): Promise<T> {
  return cached(`data:${name}`, () => getJson<T>(`/data/${name}.json`));
}

export function getOverview() {
  return staticMode
    ? staticData<SiteData>('site')
    : cached('api:overview', () => getJson<SiteData>('/api/overview'));
}

export function getModules() {
  return staticMode
    ? staticData<ModuleData[]>('modules')
    : cached('api:modules', () => getJson<ModuleData[]>('/api/modules'));
}

export async function getModule(id: string) {
  if (staticMode) {
    const modules = await getModules();
    return modules.find((item) => item.id === id) ?? null;
  }
  try {
    return await getJson<ModuleData>(`/api/modules/${encodeURIComponent(id)}`);
  } catch {
    return null;
  }
}

export function getFlows() {
  return staticMode
    ? staticData<FlowData[]>('flows')
    : cached('api:flows', () => getJson<FlowData[]>('/api/flows'));
}

export async function getFlow(id: string) {
  if (staticMode) {
    const flows = await getFlows();
    return flows.find((item) => item.id === id) ?? null;
  }
  try {
    return await getJson<FlowData>(`/api/flows/${encodeURIComponent(id)}`);
  } catch {
    return null;
  }
}

export function getArchitecture() {
  return staticMode
    ? staticData<ArchitectureData>('architecture')
    : cached('api:architecture', () => getJson<ArchitectureData>('/api/architecture'));
}

export function getTree() {
  return staticMode
    ? staticData<TreeData>('tree')
    : cached('api:tree', () => getJson<TreeData>('/api/tree'));
}

export function getMedia() {
  return staticMode
    ? staticData<MediaData>('media')
    : cached('api:media', () => getJson<MediaData>('/api/media'));
}

export function getSearchIndex() {
  return staticMode
    ? staticData<SearchEntry[]>('search-index')
    : cached('api:search-index', () => getJson<SearchEntry[]>('/api/search-index'));
}

export async function search(query: string): Promise<SearchResult> {
  const q = query.trim();
  if (!q) return { query, results: [] };
  if (!staticMode) {
    return getJson<SearchResult>(`/api/search?q=${encodeURIComponent(q)}`);
  }
  const entries = await getSearchIndex();
  return { query, results: searchIndex(entries, q) };
}
