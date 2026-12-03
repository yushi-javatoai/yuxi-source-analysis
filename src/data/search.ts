import type { SearchEntry } from './types';

function normalize(value: unknown) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function scoreEntry(entry: SearchEntry, query: string) {
  const q = normalize(query);
  if (!q) return 0;
  const title = normalize(entry.title);
  const subtitle = normalize(entry.subtitle);
  const text = normalize(entry.text);
  const keywords = entry.keywords.map(normalize);
  let value = 0;
  if (title === q) value += 120;
  if (title.startsWith(q)) value += 60;
  if (title.includes(q)) value += 40;
  if (keywords.some((keyword) => keyword === q)) value += 34;
  if (keywords.some((keyword) => keyword.includes(q))) value += 20;
  if (subtitle.includes(q)) value += 12;
  if (text.includes(q)) value += 6;
  for (const token of q.split(' ')) {
    if (!token) continue;
    if (title.includes(token)) value += 8;
    if (text.includes(token)) value += 2;
  }
  return value;
}

export function searchIndex(entries: SearchEntry[], query: string, limit = 24): SearchEntry[] {
  const ranked: SearchEntry[] = [];
  for (const entry of entries) {
    const value = scoreEntry(entry, query);
    if (value > 0) ranked.push({ ...entry, score: value });
  }
  ranked.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return ranked.slice(0, limit);
}
