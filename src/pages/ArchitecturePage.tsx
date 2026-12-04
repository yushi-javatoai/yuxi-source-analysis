import { useState } from 'react';
import { Alert, Button, Group, Loader, Modal, Tabs, Text } from '@mantine/core';
import { IconArrowsMaximize, IconMaximize } from '@tabler/icons-react';
import { getArchitecture, getFlows, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import { GraphCanvas } from '../components/GraphCanvas';
import { layerPalette } from '../theme';
import { sourceTreeUrl } from '../data/sourceLinks';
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
import { ZoomableImage } from '../components/ZoomableImage';

export function ArchitecturePage() {
  const { data: architecture, error } = useData(getArchitecture);
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (error) {
    return (
      <div className="page">
        <Alert color="red">架构数据加载失败：{error.message}</Alert>
      </div>
    );
  }
  if (!architecture || !modules) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  const lesson = architecture.lesson;
  const route = '/architecture';
  const course = buildCourse(modules, flows, architecture);
  const { next, prev } = findLesson(course, route);

  const aside = (
    <PageTOC
      extra={
        <div className="rail-panels">
          {course.lessons.length ? <LessonProgressCard course={course} route={route} /> : null}
          <div className="rail-card">
            <div className="rail-title">五层图例</div>
            <div className="rail-links">
              {architecture.layers.map((layer) => (
                <span key={layer.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, color: 'var(--ink-soft)' }}>
                  <span className="legend-dot" style={{ background: layerPalette[layer.id] }} />
                  {layer.index} {layer.label}
                </span>
              ))}
            </div>
          </div>
          <div className="rail-card">
            <div className="rail-title">读图方式</div>
            <p className="rail-note">
              先点开节点看职责与源码路径，再沿箭头观察调用方向。异步投递用动画边标出；MiniMap 可快速定位。
            </p>
          </div>
          <div className="rail-card">
            <div className="rail-title">规模</div>
            <p className="rail-note">
              {architecture.nodes.length} 个节点 · {architecture.edges.length} 条依赖
              <br />
              基线 commit b5c46a20a
            </p>
          </div>
        </div>
      }
    />
  );

  return (
    <div className="page">
      <CourseLayout aside={aside}>
        <LessonHero lesson={lesson} title="一张图看懂整体架构" />
        <ThinkCard prompt={lesson.think.prompt} reveal={lesson.think.reveal} />

        {lesson.stations.map((station, index) => (
          <Station key={station.title} index={index + 1} station={station} />
        ))}

        <section className="prose-section">
          <h2>把五层放在一张图上</h2>
          <p>
            现在回到全景。你可以先在交互图谱里点开节点，再切到官方架构图对照业务全貌。
          </p>
          <Tabs defaultValue="interactive" color="rust" keepMounted={false}>
            <Tabs.List>
              <Tabs.Tab value="interactive">交互图谱</Tabs.Tab>
              <Tabs.Tab value="official">官方架构图</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="interactive" pt="md">
              <GraphCanvas architecture={architecture} modules={modules} />
              <Text size="xs" c="dimmed" mt="sm">
                边类型：HTTP / 事件 / 数据 / 投递 / 执行 / 认证；动画边表示异步 dispatch。
              </Text>
            </Tabs.Panel>

            <Tabs.Panel value="official" pt="md">
              <div className="chart-panel">
                <Group justify="space-between" mb="sm" wrap="wrap">
                  <div>
                    <div className="chart-title">Yuxi 系统架构图</div>
                    <div className="chart-sub">.github/media/architecture.svg · README 官方图</div>
                  </div>
                  <Group gap={8}>
                    <Button size="xs" variant="light" color="rust" leftSection={<IconMaximize size={14} />} onClick={() => setZoomOpen(true)}>
                      放大查看
                    </Button>
                    <Button size="xs" variant="subtle" color="gray" component="a" href={sourceTreeUrl('.github/media/architecture.svg')} target="_blank" rel="noreferrer">
                      原始文件
                    </Button>
                  </Group>
                </Group>
                <button
                  type="button"
                  className="zoomable-image"
                  onClick={() => setZoomOpen(true)}
                  aria-label="放大查看 Yuxi 官方系统架构图"
                >
                  <img src="/brand/architecture.svg" alt="Yuxi 官方系统架构图" />
                  <span className="zoomable-hint">
                    <IconArrowsMaximize size={14} /> 点击放大
                  </span>
                </button>
              </div>
            </Tabs.Panel>
          </Tabs>
        </section>

        <Mistakes items={lesson.mistakes} />
        <Takeaway lesson={lesson} />
        <Quiz items={lesson.quiz} />
        <LessonFooter route={route} next={next} prev={prev} />
      </CourseLayout>

      <Modal opened={zoomOpen} onClose={() => setZoomOpen(false)} size="95%" title="Yuxi 官方架构图" centered>
        <ZoomableImage src="/brand/architecture.svg" alt="Yuxi 官方系统架构图" />
      </Modal>
    </div>
  );
}
