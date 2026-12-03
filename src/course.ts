import type { ArchitectureData, FlowData, LessonData, ModuleData } from './data/types';

export interface CourseLesson {
  number: string;
  volume: string;
  volumeTitle: string;
  title: string;
  question: string;
  minutes: number;
  level: string;
  route: string;
  key: string;
  type: 'lesson' | 'appendix';
}

export interface CourseVolume {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  lessons: CourseLesson[];
}

export interface Course {
  lessons: CourseLesson[];
  volumes: CourseVolume[];
  totalMinutes: number;
}

const appendices: CourseLesson[] = [
  {
    number: '附 1',
    volume: 'IV',
    volumeTitle: '证据与实践',
    title: '产品实景：架构的对照证据',
    question: '真实界面如何印证源码里的机制？',
    minutes: 5,
    level: '附录',
    route: '/showcase',
    key: '/showcase',
    type: 'appendix',
  },
  {
    number: '附 2',
    volume: 'IV',
    volumeTitle: '证据与实践',
    title: '源码地图：从目录到职责',
    question: '这些概念分别落在哪些真实文件里？',
    minutes: 5,
    level: '附录',
    route: '/source-tree',
    key: '/source-tree',
    type: 'appendix',
  },
];

function fromLesson(lesson: LessonData, title: string, route: string, type: CourseLesson['type'] = 'lesson'): CourseLesson {
  return {
    number: lesson.number,
    volume: lesson.volume,
    volumeTitle: lesson.volumeTitle,
    title,
    question: lesson.openingQuestion,
    minutes: lesson.minutes,
    level: lesson.level,
    route,
    key: route,
    type,
  };
}

export function buildCourse(
  modules: ModuleData[] | null,
  flows: FlowData[] | null,
  architecture?: ArchitectureData | null,
): Course {
  const arch = architecture?.lesson;
  const lessons: CourseLesson[] = [];

  if (arch) {
    lessons.push(fromLesson(arch, '一张图看懂整体架构', '/architecture'));
  }

  for (const module of modules ?? []) {
    lessons.push(fromLesson(module.lesson, module.title, `/modules/${module.id}`));
  }

  for (const flow of flows ?? []) {
    lessons.push(fromLesson(flow.lesson, flow.title, `/flows/${flow.id}`));
  }

  const volumes: CourseVolume[] = [
    {
      id: 'I',
      numeral: 'I',
      title: '建立全貌',
      subtitle: '先看懂它为什么存在',
      lessons: lessons.filter((lesson) => lesson.volume === 'I'),
    },
    {
      id: 'II',
      numeral: 'II',
      title: '核心模块',
      subtitle: '每个零件解决什么问题',
      lessons: lessons.filter((lesson) => lesson.volume === 'II'),
    },
    {
      id: 'III',
      numeral: 'III',
      title: '运行链路',
      subtitle: '把模块串成一条完整旅程',
      lessons: lessons.filter((lesson) => lesson.volume === 'III'),
    },
    {
      id: 'IV',
      numeral: 'IV',
      title: '证据与实践',
      subtitle: '回到真实界面与源码',
      lessons: appendices,
    },
  ].filter((volume) => volume.lessons.length > 0);

  const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);

  return { lessons, volumes, totalMinutes };
}

export function findLesson(course: Course, route: string) {
  const index = course.lessons.findIndex((lesson) => lesson.route === route);
  return {
    index,
    lesson: index >= 0 ? course.lessons[index] : null,
    prev: index > 0 ? course.lessons[index - 1] : null,
    next: index >= 0 && index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
  };
}
