import { useState } from 'react';
import { IconArrowDown, IconBulb } from '@tabler/icons-react';
import { RichText } from './RichText';

export function ThinkCard({ prompt, reveal }: { prompt: string; reveal: string }) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="think-card">
      <div className="think-label">停下来 · 想一想</div>
      <p className="think-prompt">
        <RichText text={prompt} />
      </p>
      {open ? (
        <div className="think-reveal">
          <div className="think-reveal-label">
            <IconBulb size={14} /> 一种可能的答案
          </div>
          <p>
            <RichText text={reveal} />
          </p>
          <button type="button" className="think-toggle" onClick={() => setOpen(false)}>
            收起 <IconArrowDown size={14} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>
      ) : (
        <button type="button" className="think-toggle" onClick={() => setOpen(true)}>
          我想好了，看答案 <IconArrowDown size={14} />
        </button>
      )}
    </aside>
  );
}
