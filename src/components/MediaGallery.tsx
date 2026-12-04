import { Badge, Button, Group, Modal, Text } from '@mantine/core';
import { IconArrowUpRight, IconExternalLink } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { MediaData, MediaItem, ModuleData } from '../data/types';
import { ZoomableImage } from './ZoomableImage';

export function MediaCard({
  item,
  title,
  description,
  onOpen,
  compact = false,
}: {
  item: MediaItem;
  title?: string;
  description?: string;
  onOpen: (item: MediaItem) => void;
  compact?: boolean;
}) {
  return (
    <button type="button" className="media-card" onClick={() => onOpen(item)} style={compact ? { minWidth: 0 } : undefined}>
      <div className="media-frame">
        <img src={item.thumb} alt={item.description} loading="lazy" width={item.width} height={item.height} />
      </div>
      <div className="media-body">
        <div className="media-title">{title ?? item.title}</div>
        <div className="media-desc">{description ?? item.description}</div>
      </div>
    </button>
  );
}

export function MediaGrid({
  items,
  onOpen,
  compact = false,
}: {
  items: MediaItem[];
  onOpen: (item: MediaItem) => void;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'media-strip' : 'media-grid'}>
      {items.map((item) => (
        <MediaCard key={item.id} item={item} onOpen={onOpen} compact={compact} />
      ))}
    </div>
  );
}

export function MediaLightbox({
  item,
  opened,
  onClose,
  media,
  modules,
}: {
  item: MediaItem | null;
  opened: boolean;
  onClose: () => void;
  media: MediaData | null;
  modules: ModuleData[];
}) {
  const related = item ? modules.filter((module) => item.modules.includes(module.id)) : [];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="min(1180px, 94vw)"
      title={item ? <Text fw={600}>{item.title}</Text> : null}
      centered
    >
      {item ? (
        <figure className="lightbox-figure">
          <ZoomableImage src={item.full} alt={item.description} />
          <figcaption>
            <Text size="sm" mt="sm" style={{ lineHeight: 1.75 }}>
              {item.description}
            </Text>
            <Text size="xs" c="dimmed" mt={6} style={{ lineHeight: 1.7 }}>
              {item.note}
            </Text>
            <Group gap={8} mt="md" className="lightbox-meta">
              <Text size="xs" c="dimmed">
                对应模块
              </Text>
              {related.map((module) => (
                <Button
                  key={module.id}
                  component={Link}
                  to={`/modules/${module.id}`}
                  size="compact-xs"
                  variant="light"
                  rightSection={<IconArrowUpRight size={12} />}
                  onClick={onClose}
                >
                  {module.title}
                </Button>
              ))}
            </Group>
            <Group justify="space-between" mt="md" gap="sm">
              <Text className="media-credit">{media?.credit ?? '图源：Yuxi README'}</Text>
              {media?.readmeUrl ? (
                <Button
                  component="a"
                  href={media.readmeUrl}
                  target="_blank"
                  rel="noreferrer"
                  size="compact-xs"
                  variant="subtle"
                  rightSection={<IconExternalLink size={13} />}
                >
                  README @ b5c46a20a
                </Button>
              ) : null}
            </Group>
          </figcaption>
        </figure>
      ) : null}
    </Modal>
  );
}

export function MediaStrip({
  items,
  media,
  onOpen,
  title,
}: {
  items: MediaItem[];
  media: MediaData | null;
  onOpen: (item: MediaItem) => void;
  title?: string;
}) {
  if (!items.length) return null;
  return (
    <div className="prose-section">
      <h2>{title ?? '产品实景'}</h2>
      <MediaGrid items={items} onOpen={onOpen} compact />
      <Text size="xs" c="dimmed" mt={10}>
        {media?.credit}
      </Text>
      <Group mt={10} gap={8}>
        {media?.groups
          .filter((group) => group.items.some((item) => items.some((entry) => entry.id === item.id)))
          .map((group) => (
            <Badge key={group.id} component={Link} to={`/showcase#${items[0]?.id ?? ''}`} variant="light" color="gray">
              {group.title}
            </Badge>
          ))}
      </Group>
    </div>
  );
}
