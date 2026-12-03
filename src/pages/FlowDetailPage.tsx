import { useState } from 'react';
import { Badge, Button, Drawer, Group, Loader, Text, Timeline } from '@mantine/core';
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { getArchitecture, getFlow, getFlows, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import type { FlowStep } from '../data/types';
import { FlowCanvas } from '../components/FlowCanvas';
import { PathRef } from '../components/PathRef';
import { NotFoundPage } from './NotFoundPage';
import { CourseLayout } from '../components/CourseLayout';
import { PageTOC } from '../components/PageTOC';
import { LessonHero } from '../components/LessonHero';
import { ThinkCard } from '../components/ThinkCard';
import { Station } from '../components/Station';
import { Mistakes } from '../components/Mistakes';
import { Takeaway } from '../components/Takeaway';
import { Quiz } from '../components/Quiz';
import { LessonFooter } from '../components/LessonFooter';
import { LessonProgressCard } from '../components/LessonProgressCard';
import { buildCourse, findLesson } from '../course';

export function FlowDetailPage() {
  const { id = '' } = useParams();
  const route = `/flows/${id}`;
  const { data: flow, loading } = useData(() => getFlow(id), [id]);
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);
  const { data: architecture } = useData(getArchitecture);
  const [selected, setSelected] = useState<FlowStep | null>(null);

  if (loading) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }
  if (!flow) return <NotFoundPage />;

  const lesson = flow.lesson;
  const course = buildCourse(modules, flows, architecture);
  const { next, prev } = findLesson(course, route);
  const related = modules?.filter((module) => flow.relatedModules.includes(module.id)) ?? [];

  const aside = (
    <PageTOC
      extra={
        <div className="rail-panels">
          {course.lessons.length ? <LessonProgressCard course={course} route={route} /> : null}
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
              先读故事，再看流程图。观察每一步的事务边界：谁提交事实、谁投递事件、谁拥有终态。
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
      <CourseLayout aside={aside}>
        <LessonHero lesson={lesson} title={flow.title} />
        <ThinkCard prompt={lesson.think.prompt} reveal={lesson.think.reveal} />

        {lesson.stations.map((station, index) => (
          <Station key={station.title} index={index + 1} station={station} />
        ))}

        <section className="prose-section">
          <h2>把步骤放回源码</h2>
          <p>下面这张图把刚才的叙述落到具体步骤和文件。点击节点可以查看每一步在做什么。</p>
          <FlowCanvas steps={flow.steps} onSelect={setSelected} height={Math.min(720, Math.max(480, flow.steps.length * 74))} />
          <Text size="xs" c="dimmed" mt="sm">
            滚动缩放后仍可拖动画布；步骤中的路径均为仓库真实文件。
          </Text>
        </section>

        <section className="prose-section">
          <h2>步骤时间线</h2>
          <Timeline active={flow.steps.length} bulletSize={22} lineWidth={1} color="rust">
            {flow.steps.map((step) => (
              <Timeline.Item
                key={step.order}
                bullet={<span className="mono" style={{ fontSize: 12 }}>{step.order}</span>}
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

        <Mistakes items={lesson.mistakes} />
        <Takeaway lesson={lesson} />
        <Quiz items={lesson.quiz} />
        <LessonFooter route={route} next={next} prev={prev} />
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
