import { useState } from 'react';
import { Modal, Text } from '@mantine/core';
import { IconArrowsMaximize } from '@tabler/icons-react';
import { ZoomableImage } from './ZoomableImage';

export function ImageZoom({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="lesson-figure">
        <button
          type="button"
          className="image-zoom"
          onClick={() => setOpen(true)}
          aria-label={`放大查看：${alt}`}
        >
          <img src={src} alt={alt} loading="lazy" />
          <span className="image-zoom-hint">
            <IconArrowsMaximize size={14} /> 点击放大
          </span>
        </button>
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>

      <Modal
        opened={open}
        onClose={() => setOpen(false)}
        size="min(1180px, 95vw)"
        title={alt}
        centered
      >
        <ZoomableImage src={src} alt={alt} />
        {caption ? (
          <Text size="xs" c="dimmed" mt="sm">
            {caption}
          </Text>
        ) : null}
      </Modal>
    </>
  );
}
