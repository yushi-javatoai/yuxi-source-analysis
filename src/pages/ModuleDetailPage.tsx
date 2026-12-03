import { useState } from 'react';
import { Accordion, Badge, Button, Divider, Loader, Text } from '@mantine/core';
import { IconArrowRight, IconArrowUpRight, IconBook2, IconExternalLink } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { getArchitecture, getFlows, getMedia, getModule, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import type { MediaItem } from '../data/types';
import { PathRef } from '../components/PathRef';
import { MediaLightbox, MediaStrip } from '../components/MediaGallery';
import { NotFoundPage } from './NotFoundPage';
import { sourceUrl } from '../data/sourceLinks';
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

export function ModuleDetailPage() {
  const { id = '' } = useParams();
  const route = `/modules/${id}`;
  const { data: module, loading } = useData(() => getModule(id), [id]);
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);
  const { data: architecture } = useData(getArchitecture);
  const { data: media } = useData(getMedia);
  const [lightbox, setLightbox] = useState<MediaItem | null>(null);

  if (loading) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }
  if (!module) return <NotFoundPage />;

  const lesson = module.lesson;
  const course = buildCourse(modules, flows, architecture);
  const { next, prev } = findLesson(course, route);
  const mediaItems =
    media?.groups.flatMap((group) => group.items).filter((item) => module.mediaIds.includes(item.id)) ?? [];
  const relatedFlows = flows?.filter((flow) => module.flowIds.includes(flow.id)) ?? [];

  const aside = (
    <PageTOC
      extra={
        <div className="rail-panels">
          {course.lessons.length ? <LessonProgressCard course={course} route={route} /> : null}
          <div className="rail-card">
            <div className="rail-title">上下游</div>
            <div className="rail-links">
              {module.upstream.map((link) => (
                <Link key={link.label} to={link.route}>
                  <span>{link.label}</span>
                  <IconArrowUpRight size={12} />
                </Link>
              ))}
              {module.downstream.map((link) => (
                <Link key={link.label} to={link.route}>
                  <span>{link.label}</span>
                  <IconArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          </div>
          <div className="rail-card">
            <div className="rail-title">延伸阅读</div>
            <div className="rail-links">
              {module.docs.map((doc) => (
                <a key={doc.path} href={sourceUrl(doc.path)} target="_blank" rel="noreferrer">
                  <span>
                    <IconBook2 size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                    {doc.title}
                  </span>
                  <IconExternalLink size={11} />
                </a>
              ))}
            </div>
          </div>
          <div className="rail-card">
            <div className="rail-title">概念标签</div>
            <div className="chip-row">
              {module.concepts.map((concept) => (
                <Badge key={concept} size="xs" variant="light" color="gray">
                  {concept}
                </Badge>
              ))}
            </div>
            <Button
              component={Link}
              to={`/source-tree?path=${encodeURIComponent(module.keyPaths[0]?.path ?? '')}`}
              variant="subtle"
              color="rust"
              size="compact-xs"
              mt="sm"
              rightSection={<IconArrowRight size={13} />}
            >
              在源码地图中定位
            </Button>
          </div>
        </div>
      }
    />
  );

  return (
    <div className="page">
      <CourseLayout aside={aside}>
        <LessonHero lesson={lesson} title={module.title} />
        <ThinkCard prompt={lesson.think.prompt} reveal={lesson.think.reveal} />

        {lesson.stations.map((station, index) => (
          <Station key={station.title} index={index + 1} station={station} />
        ))}

        <section className="prose-section">
          <h2>回到源码：关键路径</h2>
          <p>
            下面的路径不是装饰，而是本课结论在仓库里的落点。所有链接都固定在
            <code> b5c46a20a</code>，上游更新不会让它们漂移。
          </p>
          <div className="path-table">
            {module.keyPaths.map((item) => (
              <div className="path-row" key={item.path}>
                <PathRef path={item.path} />
                <span className="path-note">{item.note}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="prose-section">
          <h2>架构不变量</h2>
          <p>这些约束是修改该模块前必须先满足的底线，括号里是它们在源码中的归属。</p>
          <Accordion variant="separated" radius="md" chevronPosition="left">
            {module.invariants.map((item, index) => (
              <Accordion.Item key={item} value={`inv-${index}`}>
                <Accordion.Control>
                  <Text size="sm" fw={500}>
                    {item}
                  </Text>
                </Accordion.Control>
                <Accordion.Panel>
                  <Text size="xs" c="dimmed" style={{ lineHeight: 1.8 }}>
                    来源：ARCHITECTURE.md 与对应模块文档。它描述的是系统必须保持的关系，而不是实现细节。
                  </Text>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </section>

        {relatedFlows.length ? (
          <section className="prose-section">
            <h2>把机制放回一条链路</h2>
            <div className="chip-row">
              {relatedFlows.map((flow) => (
                <Button
                  key={flow.id}
                  component={Link}
                  to={`/flows/${flow.id}`}
                  variant="light"
                  color="rust"
                  size="xs"
                  rightSection={<IconArrowRight size={14} />}
                >
                  {flow.title}
                </Button>
              ))}
            </div>
          </section>
        ) : null}

        <MediaStrip items={mediaItems} media={media} onOpen={setLightbox} />

        <Mistakes items={lesson.mistakes} />
        <Takeaway lesson={lesson} />
        <Quiz items={lesson.quiz} />
        <LessonFooter route={route} next={next} prev={prev} />

        <Divider my="lg" />
        <Text size="xs" c="dimmed">
          {modules?.length ?? 8} 个模块共享同一提交基线 · MIT 内容 / Apache-2.0 站点代码
        </Text>
      </CourseLayout>

      <MediaLightbox
        item={lightbox}
        opened={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        media={media}
        modules={modules ?? []}
      />
    </div>
  );
}
