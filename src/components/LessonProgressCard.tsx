import { Link } from 'react-router-dom';
import { IconCheck, IconCircleCheck } from '@tabler/icons-react';
import type { Course } from '../course';
import { useLessonDone, useProgress, useProgressStore } from '../store/progress';
import { ProgressBar } from './ProgressBar';

export function LessonProgressCard({ course, route }: { course: Course; route: string }) {
  const done = useLessonDone(route);
  const toggle = useProgressStore((state) => state.toggle);
  const { completed } = useProgress();
  const finished = course.lessons.filter((lesson) => completed.includes(lesson.route)).length;

  return (
    <div className="rail-card">
      <div className="rail-title">学习进度</div>
      <ProgressBar value={finished} total={course.lessons.length} />
      <button type="button" className="rail-complete" data-done={done} onClick={() => toggle(route)}>
        {done ? <IconCircleCheck size={15} /> : <IconCheck size={15} />}
        {done ? '已完成 · 取消标记' : '标记本课完成'}
      </button>
      <Link to="/#course-map" className="rail-map-link">
        回到学习地图
      </Link>
    </div>
  );
}
