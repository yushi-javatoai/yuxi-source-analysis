import { useState } from 'react';
import { IconCheck, IconX } from '@tabler/icons-react';
import type { LessonQuiz } from '../data/types';
import { RichText } from './RichText';

function QuizItem({ item, index }: { item: LessonQuiz; index: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="quiz-card">
      <div className="quiz-question">
        <span className="quiz-number">Q{index + 1}</span>
        <span>
          <RichText text={item.question} />
        </span>
      </div>
      <div className="quiz-options" role="radiogroup" aria-label={`第 ${index + 1} 题选项`}>
        {item.options.map((option, optionIndex) => {
          const state = submitted
            ? optionIndex === item.answer
              ? 'correct'
              : optionIndex === selected
                ? 'wrong'
                : 'idle'
            : selected === optionIndex
              ? 'selected'
              : 'idle';
          return (
            <button
              key={option}
              type="button"
              className="quiz-option"
              data-state={state}
              role="radio"
              aria-checked={selected === optionIndex}
              onClick={() => {
                if (!submitted) setSelected(optionIndex);
              }}
              disabled={submitted}
            >
              <span className="quiz-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
              <span>
                <RichText text={option} />
              </span>
            </button>
          );
        })}
      </div>
      {submitted ? (
        <div className="quiz-result" data-correct={selected === item.answer}>
          <div className="quiz-result-label">
            {selected === item.answer ? <IconCheck size={15} /> : <IconX size={15} />}
            {selected === item.answer ? '回答正确' : `正确答案是 ${String.fromCharCode(65 + item.answer)}`}
          </div>
          <p>
            <RichText text={item.explain} />
          </p>
        </div>
      ) : (
        <button
          type="button"
          className="quiz-submit"
          disabled={selected === null}
          onClick={() => setSubmitted(true)}
        >
          提交答案
        </button>
      )}
    </div>
  );
}

export function Quiz({ items }: { items: LessonQuiz[] }) {
  return (
    <section className="prose-section">
      <h2>学习小测验</h2>
      <p className="quiz-intro">做完这一课，来检测一下核心知识点。选出答案后提交，即可看到讲解。</p>
      <div className="quiz-list">
        {items.map((item, index) => (
          <QuizItem key={item.question} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}
