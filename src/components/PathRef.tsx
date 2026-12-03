import { IconArrowUpRight } from '@tabler/icons-react';
import { sourceUrl } from '../data/sourceLinks';

export function PathRef({ path, label }: { path: string; label?: string }) {
  return (
    <a className="path-ref" href={sourceUrl(path)} target="_blank" rel="noreferrer" title={path}>
      <span>{label ?? path}</span>
      <IconArrowUpRight size={13} stroke={1.8} aria-hidden />
    </a>
  );
}
