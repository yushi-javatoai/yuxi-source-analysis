import type { LessonData } from '../data/types';
import { RichText } from './RichText';

export function LessonHero({ lesson, title }: { lesson: LessonData; title: string }) {
  return (
    <header className="lesson-head">
      <div className="lesson-meta">
        <span>LESSON {lesson.number}</span>
        <span>卷 {lesson.volume} · {lesson.volumeTitle}</span>
        <span>预计 {lesson.minutes} 分钟</span>
        <span>{lesson.level}</span>
      </div>
      <h1 className="course-title">{title}</h1>
      <div className="lesson-question">
        <RichText text={lesson.openingQuestion} />
      </div>
      <div className="lesson-goals">
        <div className="lesson-goals-label">本课你会搞清楚</div>
        <ul>
          {lesson.goals.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
      </div>
    </header>
  );
}
