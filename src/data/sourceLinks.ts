export const COMMIT = 'b5c46a20a';
export const REPO_URL = 'https://github.com/xerrors/Yuxi';
export const BLOB_BASE = `${REPO_URL}/blob/${COMMIT}/`;
export const TREE_BASE = `${REPO_URL}/tree/${COMMIT}/`;
export const README_URL = `${BLOB_BASE}README.md`;

export function sourceUrl(path: string) {
  return `${BLOB_BASE}${path.replace(/^\//, '')}`;
}

export function sourceTreeUrl(path: string) {
  return `${TREE_BASE}${path.replace(/^\//, '')}`;
}
