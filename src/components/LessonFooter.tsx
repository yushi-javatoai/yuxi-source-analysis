import { IconArrowLeft, IconArrowRight, IconCheck, IconCircleCheck } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { CourseLesson } from '../course';
import { useLessonDone, useProgressStore } from '../store/progress';
import { RichText } from './RichText';

export function LessonFooter({
  route,
  next,
  prev,
}: {
  route: string;
  next: CourseLesson | null;
  prev: CourseLesson | null;
}) {
  const done = useLessonDone(route);
  const toggle = useProgressStore((state) => state.toggle);

  return (
    <div className="lesson-footer">
      <div className="lesson-complete">
        <div>
          <div className="lesson-complete-label">读完了？</div>
          <p>标记一下，学习地图会记住你的进度。</p>
        </div>
        <button type="button" className="pill-btn pill-light" data-done={done} onClick={() => toggle(route)}>
          {done ? <IconCircleCheck size={17} /> : <IconCheck size={17} />}
          {done ? '已完成 · 点击取消' : '标记本课完成'}
        </button>
      </div>

      <div className="lesson-nav-row">
        {prev ? (
          <Link to={prev.route} className="lesson-prev">
            <span className="lesson-nav-label">
              <IconArrowLeft size={13} /> PREV
            </span>
            <strong>{prev.title}</strong>
          </Link>
        ) : (
          <Link to="/#course-map" className="lesson-prev">
            <span className="lesson-nav-label">
              <IconArrowLeft size={13} /> MAP
            </span>
            <strong>返回学习地图</strong>
          </Link>
        )}

        {next ? (
          <Link to={next.route} className="lesson-next">
            <span className="lesson-nav-label">
              NEXT · 第 {next.number} 课 <IconArrowRight size={14} />
            </span>
            <strong>{next.title}</strong>
            <span className="lesson-next-question">
              <RichText text={next.question} />
            </span>
          </Link>
        ) : (
          <Link to="/showcase" className="lesson-next">
            <span className="lesson-nav-label">
              NEXT · 附录 <IconArrowRight size={14} />
            </span>
            <strong>产品实景：架构的对照证据</strong>
            <span className="lesson-next-question">把机制与真实界面逐一对上号。</span>
          </Link>
        )}
      </div>
    </div>
  );
}
