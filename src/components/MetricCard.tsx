import { useEffect, useRef, useState } from 'react';
import type { Metric } from '../data/types';

function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  const frame = useRef(0);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || target === 0) {
      setValue(target);
      return;
    }
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [target]);
  return value;
}

export function MetricCard({ metric, value }: { metric: Metric; value: number | string }) {
  const numeric = typeof value === 'number' ? value : Number.NaN;
  const animated = useCountUp(Number.isFinite(numeric) ? numeric : 0);
  const display = typeof value === 'string' ? value : animated.toLocaleString('en-US');

  return (
    <div className="metric-card reveal">
      <div className="metric-label">{metric.label}</div>
      <div className="metric-value">
        {display}
        {metric.unit ? <span className="unit">{metric.unit}</span> : null}
      </div>
      <div className="metric-detail">{metric.detail}</div>
    </div>
  );
}
