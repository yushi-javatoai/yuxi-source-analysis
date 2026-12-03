import { Badge, Group, Loader } from '@mantine/core';
import { IconArrowUpRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { getFlows } from '../data/client';
import { useData } from '../hooks/useData';
import { SectionHeader } from '../components/SectionHeader';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';

export function FlowsPage() {
  const { data: flows, error } = useData(getFlows);

  if (error) return <div className="page"><div className="empty-panel">流程数据加载失败：{error.message}</div></div>;
  if (!flows) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  return (
    <div className="page">
      <CourseHeader
        eyebrow="RUN FLOWS · 运行流程"
        title="四条链路，串起事实与执行"
        lede="每条流程都可点击步骤查看细节与源码路径。注意观察事务边界：接收、调度、执行与终态分别由谁拥有。"
        meta={
          <>
            <span>{flows.length} FLOWS</span>
            <span>{flows.reduce((sum, flow) => sum + flow.steps.length, 0)} STEPS</span>
            <span>@b5c46a20a</span>
          </>
        }
      />

      <CourseLayout>
        <SectionHeader
          eyebrow="FLOW INDEX"
          title="流程索引"
          description="一次对话、文档入库、人工审批、后台作业与定时任务。"
        />
        <div className="card-grid">
          {flows.map((flow, index) => (
            <Link key={flow.id} to={`/flows/${flow.id}`} className="module-card" style={{ minHeight: 230 }}>
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <span className="module-index">FLOW 0{index + 1}</span>
                <IconArrowUpRight size={16} color="var(--accent)" />
              </Group>
              <div>
                <h3 className="module-card-title">{flow.title}</h3>
                <div className="module-card-sub" style={{ marginTop: 6 }}>{flow.scenario}</div>
              </div>
              <div className="module-card-tagline">{flow.summary}</div>
              <Group gap={6}>
                <Badge size="xs" variant="light" color="gray">
                  {flow.steps.length} 步
                </Badge>
                <Badge size="xs" variant="light" color="gray">
                  {flow.relatedModules.length} 个模块
                </Badge>
              </Group>
            </Link>
          ))}
        </div>
      </CourseLayout>
    </div>
  );
}
