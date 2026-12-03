import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Group, Loader, Tabs, Text } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { getMedia, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import type { MediaItem } from '../data/types';
import { MediaGrid, MediaLightbox } from '../components/MediaGallery';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';

export function ShowcasePage() {
  const { data: media, error } = useData(getMedia);
  const { data: modules } = useData(getModules);
  const [params, setParams] = useSearchParams();
  const [lightbox, setLightbox] = useState<MediaItem | null>(null);
  const activeGroup = params.get('group') ?? media?.groups[0]?.id ?? '';

  const allItems = useMemo(() => media?.groups.flatMap((group) => group.items) ?? [], [media]);

  useEffect(() => {
    if (!media) return;
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const item = allItems.find((entry) => entry.id === hash);
    if (item) setLightbox(item);
  }, [media, allItems]);

  const open = (item: MediaItem) => {
    setLightbox(item);
    window.history.replaceState(null, '', `#${item.id}`);
  };
  const close = () => {
    setLightbox(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  if (error) return <div className="page"><div className="empty-panel">产品实景加载失败：{error.message}</div></div>;
  if (!media || !modules) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  const group = media.groups.find((entry) => entry.id === activeGroup) ?? media.groups[0];

  const aside = (
    <aside className="rail-panels" style={{ marginTop: 0 }}>
      <div className="rail-card">
        <div className="rail-title">能力分组</div>
        <div className="rail-links">
          {media.groups.map((entry) => (
            <a
              key={entry.id}
              href={`?group=${entry.id}`}
              style={{ fontWeight: entry.id === group.id ? 600 : 400, color: entry.id === group.id ? 'var(--accent)' : undefined }}
              onClick={(event) => {
                event.preventDefault();
                const next = new URLSearchParams(params);
                next.set('group', entry.id);
                setParams(next, { replace: true });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span>{entry.title}</span>
              <span className="mono">{entry.items.length}</span>
            </a>
          ))}
        </div>
      </div>
      <div className="rail-card">
        <div className="rail-title">署名</div>
        <p className="rail-note">{media.credit}</p>
        <Button
          component="a"
          href={media.readmeUrl}
          target="_blank"
          rel="noreferrer"
          variant="subtle"
          color="rust"
          size="compact-xs"
          mt="sm"
          rightSection={<IconExternalLink size={13} />}
        >
          README 原文
        </Button>
      </div>
      <div className="rail-card">
        <div className="rail-title">说明</div>
        <p className="rail-note">
          截图已本地化为 WebP，构建产物不依赖外部图床。点击任意截图可查看大图，并跳转到对应源码模块。
        </p>
      </div>
    </aside>
  );

  return (
    <div className="page">
      <CourseHeader
        eyebrow="PRODUCT EVIDENCE · 产品实景"
        title="产品实景：架构的对照证据"
        lede="README 的 6 组 30 张界面截图，按能力域整理。每张图附有原始文案与“它对应哪段源码机制”的说明，点击可查看大图并跳转到相关模块。"
        meta={
          <>
            <span>{allItems.length} SCREENSHOTS</span>
            <span>{media.groups.length} GROUPS</span>
            <span>YUXI README · MIT</span>
          </>
        }
      />

      <CourseLayout wide aside={aside}>
        <Tabs
          value={group.id}
          onChange={(value) => {
            if (!value) return;
            const next = new URLSearchParams(params);
            next.set('group', value);
            setParams(next, { replace: true });
          }}
          color="rust"
          keepMounted={false}
        >
          <Tabs.List className="tabs-scroll">
            {media.groups.map((entry) => (
              <Tabs.Tab key={entry.id} value={entry.id}>
                {entry.title}
              </Tabs.Tab>
            ))}
          </Tabs.List>

          {media.groups.map((entry) => (
            <Tabs.Panel key={entry.id} value={entry.id} pt="lg">
              <div className="rail-card" style={{ marginBottom: 18 }}>
                <div className="rail-title">README 导语</div>
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.9 }}>
                  {entry.intro}
                </Text>
                <Group gap={8} mt={10}>
                  {entry.moduleIds.map((id) => {
                    const module = modules.find((item) => item.id === id);
                    return module ? (
                      <Badge key={id} variant="light" color="gray">
                        {module.title}
                      </Badge>
                    ) : null;
                  })}
                </Group>
              </div>
              <MediaGrid items={entry.items} onOpen={open} />
            </Tabs.Panel>
          ))}
        </Tabs>

        <Text size="xs" c="dimmed" mt="lg">
          {media.credit} 截图已本地化存储，构建产物不依赖外部图床。
        </Text>
      </CourseLayout>

      <MediaLightbox item={lightbox} opened={Boolean(lightbox)} onClose={close} media={media} modules={modules} />
    </div>
  );
}
