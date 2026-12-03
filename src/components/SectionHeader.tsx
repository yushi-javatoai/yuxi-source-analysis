import { ReactNode } from 'react';

export function SectionHeader({
  eyebrow,
  title,
  description,
  extra,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        {eyebrow ? <div className="section-eyebrow">{eyebrow}</div> : null}
        <h2 className="section-title">{title}</h2>
        {description ? <div className="section-desc">{description}</div> : null}
      </div>
      {extra}
    </div>
  );
}
