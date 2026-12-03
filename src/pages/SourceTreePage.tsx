import { useEffect, useMemo, useState } from 'react';
import { ActionIcon, Badge, Button, Group, Loader, Text, TextInput, Tooltip } from '@mantine/core';
import {
  IconChevronDown,
  IconChevronRight,
  IconCopy,
  IconExternalLink,
  IconFileCode,
  IconFolder,
  IconFolderOpen,
  IconSearch,
} from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { getTree } from '../data/client';
import { useData } from '../hooks/useData';
import type { TreeNode } from '../data/types';
import { sourceTreeUrl, sourceUrl } from '../data/sourceLinks';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';

interface Row {
  node: TreeNode;
  depth: number;
}

function flattenVisible(nodes: TreeNode[], expanded: Set<string>, depth = 0, out: Row[] = []) {
  for (const node of nodes) {
    out.push({ node, depth });
    if (node.type === 'dir' && node.children?.length && expanded.has(node.path)) {
      flattenVisible(node.children, expanded, depth + 1, out);
    }
  }
  return out;
}

function flattenAll(nodes: TreeNode[], depth = 0, out: Row[] = []) {
  for (const node of nodes) {
    out.push({ node, depth });
    if (node.children) flattenAll(node.children, depth + 1, out);
  }
  return out;
}

const defaultExpanded = [
  'backend',
  'backend/yuxi',
  'backend/yuxi/modules',
  'backend/yuxi/modules/agents',
  'frontend',
  'frontend/src',
  'frontend/src/modules',
  'docs',
  'packages',
];

export function SourceTreePage() {
  const { data, error } = useData(getTree);
  const [params, setParams] = useSearchParams();
  const selectedPath = params.get('path') ?? '';
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(defaultExpanded));
  const [copied, setCopied] = useState(false);

  const allRows = useMemo(() => (data ? flattenAll(data.roots) : []), [data]);
  const nodeMap = useMemo(() => new Map(allRows.map((row) => [row.node.path, row.node])), [allRows]);
  const selected = nodeMap.get(selectedPath) ?? null;

  useEffect(() => {
    if (!selectedPath) return;
    const parts = selectedPath.split('/');
    const ancestors: string[] = [];
    for (let i = 1; i < parts.length; i += 1) ancestors.push(parts.slice(0, i).join('/'));
    setExpanded((current) => new Set([...current, ...ancestors]));
  }, [selectedPath]);

  const filteredRows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return null;
    return allRows
      .filter((row) => row.node.path.toLowerCase().includes(q) || row.node.note?.toLowerCase().includes(q))
      .slice(0, 120);
  }, [allRows, filter]);

  const rows = filteredRows ?? (data ? flattenVisible(data.roots, expanded) : []);

  const toggle = (path: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const select = (path: string) => {
    const next = new URLSearchParams(params);
    next.set('path', path);
    setParams(next, { replace: true });
  };

  if (error) return <div className="page"><div className="empty-panel">目录数据加载失败：{error.message}</div></div>;
  if (!data) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  const aside = (
    <aside className="rail-panels" style={{ marginTop: 0 }}>
      <div className="rail-card">
        <div className="rail-title">范围</div>
        <p className="rail-note">
          backend/yuxi 各层 · frontend/src · packages · docs · docker 与根文件；共 {allRows.length} 个树节点。
        </p>
      </div>
      <div className="rail-card">
        <div className="rail-title">快速定位</div>
        <div className="rail-links">
          {['backend/yuxi/modules/agents', 'frontend/src/modules/session', 'docs/mechanisms', 'backend/yuxi/sandbox_runner'].map((path) => (
            <a key={path} href="#" onClick={(event) => { event.preventDefault(); select(path); }}>
              <span className="mono" style={{ fontSize: 11.5 }}>{path}</span>
            </a>
          ))}
        </div>
      </div>
      <div className="rail-card">
        <div className="rail-title">说明</div>
        <p className="rail-note">
          模块关键路径已自动插入并标注职责；选中节点可在右侧查看说明与固定 commit 的 GitHub 链接。
        </p>
      </div>
    </aside>
  );

  return (
    <div className="page">
      <CourseHeader
        eyebrow="SOURCE MAP · 源码地图"
        title="从目录到职责"
        lede="覆盖 backend/yuxi、frontend/src、packages、docs 与 docker 的真实目录结构。支持路径搜索、展开与 GitHub 定点跳转。"
        meta={
          <>
            <span>{allRows.length} NODES</span>
            <span>{data.roots.length} ROOTS</span>
            <span>@b5c46a20a</span>
          </>
        }
      />

      <CourseLayout wide aside={aside}>
        <div className="tree-layout">
          <div className="tree-panel">
            <div className="tree-filter">
              <TextInput
                value={filter}
                onChange={(event) => setFilter(event.currentTarget.value)}
                placeholder="过滤路径或职责，如 runner、sse、document_parsing"
                leftSection={<IconSearch size={15} />}
                rightSection={
                  filter ? (
                    <Badge size="xs" variant="light" color="gray">
                      {filteredRows?.length ?? 0}
                    </Badge>
                  ) : null
                }
              />
            </div>
            <div className="tree-scroll">
              {rows.length === 0 ? (
                <Text size="sm" c="dimmed" p="md">
                  没有匹配的路径。
                </Text>
              ) : (
                rows.map(({ node, depth }) => {
                  const isDir = node.type === 'dir';
                  const isOpen = expanded.has(node.path);
                  return (
                    <div
                      key={node.path}
                      className="tree-row"
                      data-active={selectedPath === node.path}
                      style={{ paddingLeft: (filteredRows ? 0 : depth) * 16 + 10 }}
                      onClick={() => select(node.path)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          select(node.path);
                        }
                      }}
                    >
                      {isDir ? (
                        <ActionIcon
                          size="xs"
                          variant="subtle"
                          color="gray"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggle(node.path);
                          }}
                          aria-label={isOpen ? '收起' : '展开'}
                        >
                          {isOpen ? <IconChevronDown size={13} /> : <IconChevronRight size={13} />}
                        </ActionIcon>
                      ) : (
                        <span style={{ width: 22 }} />
                      )}
                      {isDir ? (
                        isOpen ? <IconFolderOpen size={15} color="var(--accent)" /> : <IconFolder size={15} color="var(--accent)" />
                      ) : (
                        <IconFileCode size={15} color="var(--ink-faint)" />
                      )}
                      <span className="tree-name">{filteredRows ? node.path : node.name}</span>
                      {node.count && isDir ? <span className="tree-count">{node.count}</span> : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="tree-detail">
            {selected ? (
              <>
                <Group justify="space-between" align="flex-start" wrap="nowrap">
                  <h3>{selected.path}</h3>
                  <Badge size="xs" variant="light" color="gray">
                    {selected.type === 'dir' ? '目录' : '文件'}
                  </Badge>
                </Group>
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.85 }}>
                  {selected.note ?? '该节点来自仓库真实目录；可在 GitHub 中查看完整内容。'}
                </Text>
                <Group gap={8} mt="md">
                  <Button
                    component="a"
                    href={selected.type === 'dir' ? sourceTreeUrl(selected.path) : sourceUrl(selected.path)}
                    target="_blank"
                    rel="noreferrer"
                    size="compact-xs"
                    variant="light"
                    color="rust"
                    rightSection={<IconExternalLink size={13} />}
                  >
                    GitHub @ b5c46a20a
                  </Button>
                  <Tooltip label={copied ? '已复制' : '复制路径'} withArrow>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      onClick={() => {
                        navigator.clipboard?.writeText(selected.path).then(() => {
                          setCopied(true);
                          window.setTimeout(() => setCopied(false), 1200);
                        });
                      }}
                      aria-label="复制路径"
                    >
                      <IconCopy size={16} />
                    </ActionIcon>
                  </Tooltip>
                  {selected.type === 'dir' ? (
                    <Button size="compact-xs" variant="subtle" color="gray" onClick={() => toggle(selected.path)}>
                      {expanded.has(selected.path) ? '收起节点' : '展开节点'}
                    </Button>
                  ) : null}
                </Group>
                {selected.children?.length ? (
                  <>
                    <div className="side-title" style={{ marginTop: 20 }}>
                      直接子节点
                    </div>
                    <div className="chip-row">
                      {selected.children.slice(0, 12).map((child) => (
                        <Badge
                          key={child.path}
                          variant="light"
                          color="gray"
                          style={{ cursor: 'pointer' }}
                          onClick={() => select(child.path)}
                        >
                          {child.name}
                        </Badge>
                      ))}
                      {selected.children.length > 12 ? <Badge variant="light" color="gray">+{selected.children.length - 12}</Badge> : null}
                    </div>
                  </>
                ) : null}
                <Text size="xs" c="dimmed" mt="md">
                  共 {allRows.length} 个树节点；模块关键路径已自动插入并标注职责。
                </Text>
              </>
            ) : (
              <>
                <h3>选择一个节点</h3>
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.85 }}>
                  左侧目录来自 {data.roots.length} 个白名单根。选中目录或文件后，这里显示职责说明与固定 commit 的 GitHub 链接。
                </Text>
                <div className="chip-row" style={{ marginTop: 14 }}>
                  {['backend/yuxi/modules/agents', 'frontend/src/modules/session', 'docs/mechanisms'].map((path) => (
                    <Badge key={path} variant="light" color="gray" style={{ cursor: 'pointer' }} onClick={() => select(path)}>
                      {path}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </CourseLayout>
    </div>
  );
}
