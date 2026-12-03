export function ProgressBar({ value, total, label }: { value: number; total: number; label?: string }) {
  const percent = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="progress">
      <div className="progress-head">
        <span>{label ?? '学习进度'}</span>
        <strong>
          {value}/{total}
        </strong>
      </div>
      <div className="progress-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
