import { ReactNode } from 'react';
import { PageTOC } from './PageTOC';

export function CourseLayout({
  children,
  aside,
  wide = false,
}: {
  children: ReactNode;
  aside?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`course-layout${wide ? ' course-layout-wide' : ''}`}>
      <div className="course-main">{children}</div>
      <aside className="course-rail">{aside ?? <PageTOC />}</aside>
    </div>
  );
}

export function CourseHeader({
  eyebrow,
  title,
  lede,
  meta,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="course-head">
      <div className="course-eyebrow">{eyebrow}</div>
      <h1 className="course-title">{title}</h1>
      {lede ? <div className="course-lede">{lede}</div> : null}
      {meta ? <div className="course-meta">{meta}</div> : null}
    </header>
  );
}
