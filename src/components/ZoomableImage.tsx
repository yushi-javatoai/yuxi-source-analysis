import { PointerEvent, useEffect, useRef, useState } from 'react';
import { IconExternalLink, IconRefresh, IconZoomIn, IconZoomOut } from '@tabler/icons-react';

const MIN_SCALE = 0.5;
const MAX_SCALE = 6;
const clamp = (value: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

export function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const viewport = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const cx = event.clientX - rect.left - rect.width / 2;
      const cy = event.clientY - rect.top - rect.height / 2;
      const factor = Math.exp(-event.deltaY * 0.0016);

      setView((current) => {
        const nextScale = clamp(current.scale * factor);
        const ratio = nextScale / current.scale;
        return {
          scale: nextScale,
          x: cx - (cx - current.x) * ratio,
          y: cy - (cy - current.y) * ratio,
        };
      });
    };

    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  const reset = () => setView({ scale: 1, x: 0, y: 0 });

  const zoomBy = (delta: number) => {
    setView((current) => ({
      ...current,
      scale: clamp(current.scale + delta),
    }));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (view.scale <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = { x: event.clientX, y: event.clientY, ox: view.x, oy: view.y };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    if (!state) return;
    setView((current) => ({
      ...current,
      x: state.ox + event.clientX - state.x,
      y: state.oy + event.clientY - state.y,
    }));
  };

  const endDrag = () => {
    dragState.current = null;
    setDragging(false);
  };

  return (
    <div className="zoom-shell">
      <div
        ref={viewport}
        className={`zoom-viewport${dragging ? ' is-dragging' : ''}`}
        data-zoomed={view.scale > 1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={reset}
        onKeyDown={(event) => {
          if (event.key === '+' || event.key === '=') zoomBy(0.25);
          if (event.key === '-') zoomBy(-0.25);
          if (event.key === '0') reset();
        }}
        tabIndex={0}
        role="group"
        aria-label={`图片查看器：${alt}`}
      >
        <img
          src={src}
          alt={alt}
          className="zoom-image"
          draggable={false}
          style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` }}
        />
      </div>

      <div className="zoom-toolbar">
        <button type="button" className="zoom-btn" onClick={() => zoomBy(-0.25)} aria-label="缩小">
          <IconZoomOut size={16} />
        </button>
        <span className="zoom-percent" aria-live="polite">
          {Math.round(view.scale * 100)}%
        </span>
        <button type="button" className="zoom-btn" onClick={() => zoomBy(0.25)} aria-label="放大">
          <IconZoomIn size={16} />
        </button>
        <button type="button" className="zoom-btn" onClick={reset} aria-label="重置缩放">
          <IconRefresh size={15} />
        </button>
        <a className="zoom-original" href={src} target="_blank" rel="noreferrer">
          原始图片 <IconExternalLink size={12} />
        </a>
      </div>
      <p className="zoom-hint">Ctrl / ⌘ + 滚轮缩放 · 放大后可拖拽移动 · 双击或「重置」复原</p>
    </div>
  );
}
