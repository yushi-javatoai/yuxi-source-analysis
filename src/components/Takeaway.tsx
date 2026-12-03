import type { LessonData } from '../data/types';
import { RichText } from './RichText';

export function Takeaway({ lesson }: { lesson: LessonData }) {
  return (
    <section className="prose-section">
      <h2>本课小结</h2>
      <div className="takeaway-card">
        <div className="takeaway-label">本课核心 · TAKEAWAY</div>
        <p className="takeaway-text">
          <RichText text={lesson.takeaway} />
        </p>
      </div>
      <div className="learned-card">
        <div className="learned-label">这一课你搞懂了</div>
        <ul>
          {lesson.learned.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      </div>
      <p className="next-question">{lesson.nextQuestion}</p>
    </section>
  );
}
