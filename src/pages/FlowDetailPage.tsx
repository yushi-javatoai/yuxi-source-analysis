import { useState } from 'react';
import { Badge, Button, Drawer, Group, Loader, Text, Timeline } from '@mantine/core';
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { getFlow, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import type { FlowStep } from '../data/types';
import { FlowCanvas } from '../components/FlowCanvas';
import { PathRef } from '../components/PathRef';
import { NotFoundPage } from './NotFoundPage';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';
import { PageTOC } from '../components/PageTOC';

export function FlowDetailPage() {
  const { id = '' } = useParams();
  const { data: flow, loading } = useData(() => getFlow(id), [id]);
  const { data: modules } = useData(getModules);
  const [selected, setSelected] = useState<FlowStep | null>(null);

  if (loading) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }
  if (!flow) return <NotFoundPage />;

  const related = modules?.filter((module) => flow.relatedModules.includes(module.id)) ?? [];

  const aside = (
    <PageTOC
      extra={
        <div className="rail-panels">
          <div className="rail-card">
            <div className="rail-title">关联模块</div>
            <div className="rail-links">
              {related.map((module) => (
                <Link key={module.id} to={`/modules/${module.id}`}>
                  <span>{module.title}</span>
                  <IconArrowRight size={12} />
                </Link>
              ))}
            </div>
          </div>
          <div className="rail-card">
            <div className="rail-title">阅读提示</div>
            <p className="rail-note">
              观察每一步的事务边界：谁提交事实、谁投递事件、谁拥有终态。流程中出现的路径均为仓库真实文件。
            </p>
            <Badge mt="sm" variant="light" color="gray" size="xs">
              commit b5c46a20a
            </Badge>
          </div>
          <Button component={Link} to="/flows" variant="light" color="rust" size="compact-xs" fullWidth leftSection={<IconArrowLeft size={13} />}>
            返回流程索引
          </Button>
        </div>
      }
    />
  );

  return (
    <div className="page">
      <CourseHeader
        eyebrow={`RUN FLOW · ${flow.steps.length} STEPS`}
        title={flow.title}
        lede={flow.summary}
        meta={
          <>
            <span>{flow.scenario}</span>
            <span>{flow.relatedModules.length} MODULES</span>
          </>
        }
      />

      <CourseLayout aside={aside}>
        <section className="prose-section">
          <h2>交互流程图</h2>
          <FlowCanvas steps={flow.steps} onSelect={setSelected} height={Math.min(720, Math.max(480, flow.steps.length * 74))} />
          <Text size="xs" c="dimmed" mt="sm">
            点击步骤节点查看细节；滚动缩放后仍可拖动画布。
          </Text>
        </section>

        <section className="prose-section">
          <h2>步骤时间线</h2>
          <Timeline active={flow.steps.length} bulletSize={22} lineWidth={1} color="rust">
            {flow.steps.map((step) => (
              <Timeline.Item
                key={step.order}
                bullet={<span className="mono" style={{ fontSize: 10 }}>{step.order}</span>}
                title={`${step.actor} · ${step.title}`}
              >
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.85 }}>
                  {step.detail}
                </Text>
                <Group gap={10} mt={6} wrap="wrap">
                  {step.paths.map((path) => (
                    <PathRef key={path} path={path} label={path.split('/').slice(-1)[0]} />
                  ))}
                </Group>
              </Timeline.Item>
            ))}
          </Timeline>
        </section>
      </CourseLayout>

      <Drawer opened={Boolean(selected)} onClose={() => setSelected(null)} position="right" size={420} title="步骤详情">
        {selected ? (
          <div>
            <div className="detail-kicker">
              STEP {String(selected.order).padStart(2, '0')} · {selected.actor}
            </div>
            <Text fw={600} size="lg" style={{ fontFamily: 'var(--display)' }}>
              {selected.title}
            </Text>
            <Text size="sm" c="dimmed" mt="sm" style={{ lineHeight: 1.85 }}>
              {selected.detail}
            </Text>
            <div className="side-title" style={{ marginTop: 20 }}>
              涉及源码
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {selected.paths.map((path) => (
                <PathRef key={path} path={path} />
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
