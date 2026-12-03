import { useEffect, useMemo, useState } from 'react';
import { Spotlight } from '@mantine/spotlight';
import { Text } from '@mantine/core';
import { IconFileCode, IconGitBranch, IconPackage, IconPhoto, IconRoute } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { getSearchIndex } from '../data/client';
import type { SearchEntry } from '../data/types';

const typeMeta: Record<string, { group: string; icon: typeof IconPackage }> = {
  module: { group: '模块', icon: IconPackage },
  path: { group: '源码路径', icon: IconFileCode },
  concept: { group: '概念', icon: IconGitBranch },
  flow: { group: '流程', icon: IconRoute },
  media: { group: '产品实景', icon: IconPhoto },
  doc: { group: '文档', icon: IconFileCode },
  tree: { group: '目录', icon: IconGitBranch },
};

export function SearchSpotlight() {
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    getSearchIndex()
      .then(setEntries)
      .catch(() => setEntries([]));
  }, []);

  const actions = useMemo(
    () =>
      entries.map((entry) => {
        const meta = typeMeta[entry.type] ?? typeMeta.concept;
        const Icon = meta.icon;
        return {
          id: entry.id,
          group: meta.group,
          label: entry.title,
          description: entry.subtitle,
          leftSection: <Icon size={18} stroke={1.6} />,
          keywords: [entry.subtitle, ...entry.keywords, entry.text.slice(0, 160)].filter(Boolean),
          onClick: () => navigate(entry.route),
        };
      }),
    [entries, navigate],
  );

  return (
    <>
      <Spotlight
        actions={actions}
        nothingFound={
          <Text c="dimmed" size="sm" p="md">
            没有匹配结果，试试「Run」「MCP」「sandbox」「知识图谱」。
          </Text>
        }
        highlightQuery
        limit={18}
        scrollable
        maxHeight={520}
        shortcut={['mod + K']}
        searchProps={{
          placeholder: '搜索模块、概念、源码路径、截图…',
          leftSection: null,
        }}
      />
    </>
  );
}
