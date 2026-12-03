import { Badge, Group, Loader } from '@mantine/core';
import { IconArrowUpRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { getModules } from '../data/client';
import { useData } from '../hooks/useData';
import { SectionHeader } from '../components/SectionHeader';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';

export function ModulesPage() {
  const { data: modules, error } = useData(getModules);

  if (error) return <div className="page"><div className="empty-panel">模块数据加载失败：{error.message}</div></div>;
  if (!modules) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  return (
    <div className="page">
      <CourseHeader
        eyebrow="MODULE INDEX · 核心模块"
        title="八个模块，读懂 Yuxi 的运行机制"
        lede="每个模块页包含职责、关键源码路径、上下游依赖、设计要点与架构不变量，并挂接对应的 README 产品实景截图。"
        meta={
          <>
            <span>8 MODULES</span>
            <span>{modules.reduce((sum, module) => sum + module.keyPaths.length, 0)} KEY PATHS</span>
            <span>@b5c46a20a</span>
          </>
        }
      />

      <CourseLayout>
        <SectionHeader
          eyebrow="INDEX"
          title="模块索引"
          description="按运行链路排序：先看 Agent 生命周期，再看能力面与执行面。"
        />
        <div className="card-grid">
          {modules.map((module) => (
            <Link key={module.id} to={`/modules/${module.id}`} className="module-card">
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <span className="module-index">{module.index} / MODULE</span>
                <IconArrowUpRight size={16} color="var(--accent)" />
              </Group>
              <div>
                <h3 className="module-card-title">{module.title}</h3>
                <div className="module-card-sub" style={{ marginTop: 6 }}>{module.subtitle}</div>
              </div>
              <div className="chip-row">
                {module.concepts.slice(0, 3).map((concept) => (
                  <Badge key={concept} size="xs" variant="light" color="gray">
                    {concept}
                  </Badge>
                ))}
              </div>
              <div className="module-card-tagline">{module.tagline}</div>
              <div className="module-index" style={{ color: 'var(--ink-faint)', letterSpacing: 0 }}>
                {module.keyPaths.length} 条关键路径 · {module.mediaIds.length} 张实景
              </div>
            </Link>
          ))}
        </div>
      </CourseLayout>
    </div>
  );
}
