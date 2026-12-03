import { useState } from 'react';
import { Accordion, Badge, Button, Divider, Loader, Text } from '@mantine/core';
import { IconArrowRight, IconArrowUpRight, IconBook2, IconExternalLink } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { getFlows, getMedia, getModule, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import type { MediaItem } from '../data/types';
import { PathRef } from '../components/PathRef';
import { MediaLightbox, MediaStrip } from '../components/MediaGallery';
import { NotFoundPage } from './NotFoundPage';
import { sourceUrl } from '../data/sourceLinks';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';
import { PageTOC } from '../components/PageTOC';

export function ModuleDetailPage() {
  const { id = '' } = useParams();
  const { data: module, loading } = useData(() => getModule(id), [id]);
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);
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

  const mediaItems =
    media?.groups.flatMap((group) => group.items).filter((item) => module.mediaIds.includes(item.id)) ?? [];
  const relatedFlows = flows?.filter((flow) => module.flowIds.includes(flow.id)) ?? [];

  const aside = (
    <>
      <PageTOC
        extra={
          <div className="rail-panels">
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
    </>
  );

  return (
    <div className="page">
      <CourseHeader
        eyebrow={`${module.index} · CORE MODULE · ${module.concepts.slice(0, 3).join(' / ')}`}
        title={module.title}
        lede={module.tagline}
        meta={
          <>
            <span>{module.subtitle}</span>
            <span>{module.keyPaths.length} KEY PATHS</span>
            <span>{module.mediaIds.length} SCREENSHOTS</span>
          </>
        }
      />

      <CourseLayout aside={aside}>
        <section className="prose-section">
          <h2>职责概述</h2>
          <ul className="bullet-list">
            {module.responsibility.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="prose-section">
          <h2>关键源码路径</h2>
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
          <h2>设计要点</h2>
          <ul className="bullet-list">
            {module.designPoints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="prose-section">
          <h2>架构不变量</h2>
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
                    该不变量来自 ARCHITECTURE.md 与对应模块文档，是修改该模块前必须先满足的约束。
                  </Text>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </section>

        {relatedFlows.length ? (
          <section className="prose-section">
            <h2>相关流程</h2>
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
