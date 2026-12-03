import { ReactNode, useEffect, useState } from 'react';

interface Heading {
  id: string;
  text: string;
}

export function PageTOC({ extra, title = '本页站点' }: { extra?: ReactNode; title?: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const root = document.querySelector('.course-main');
    if (!root) return;
    let observer: IntersectionObserver | null = null;

    const scan = () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('h2'));
      const items = nodes.map((node, index) => {
        if (!node.id) node.id = `section-${index + 1}`;
        return { id: node.id, text: node.textContent?.trim() ?? '' };
      });
      setHeadings(items);
      setActive((current) => current || items[0]?.id || '');

      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setActive(visible[0].target.id);
        },
        { rootMargin: '-18% 0px -68% 0px', threshold: [0, 1] },
      );
      nodes.forEach((node) => observer?.observe(node));
    };

    scan();
    let timer = 0;
    const mutation = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    });
    mutation.observe(root, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      mutation.disconnect();
    };
  }, []);

  return (
    <div className="toc">
      <div className="toc-title">{title}</div>
      {headings.length ? (
        <nav aria-label="本页目录">
          {headings.map((heading, index) => (
            <a
              key={heading.id}
              href={`#${heading.id}`}
              className="toc-link"
              data-active={active === heading.id}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <span className="toc-dot" />
              <span className="toc-num">{index + 1}</span>
              <span className="toc-text">{heading.text}</span>
            </a>
          ))}
        </nav>
      ) : (
        <p className="toc-empty">本页无小节，使用左侧课程地图继续浏览。</p>
      )}
      {extra}
    </div>
  );
}
