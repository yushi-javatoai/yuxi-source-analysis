import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completed: string[];
  toggle: (route: string) => void;
  clear: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      completed: [],
      toggle: (route) =>
        set((state) => ({
          completed: state.completed.includes(route)
            ? state.completed.filter((item) => item !== route)
            : [...state.completed, route],
        })),
      clear: () => set({ completed: [] }),
    }),
    { name: 'yuxi-course-progress' },
  ),
);

export function useLessonDone(route: string) {
  return useProgressStore((state) => state.completed.includes(route));
}

export function useProgress() {
  const completed = useProgressStore((state) => state.completed);
  const toggle = useProgressStore((state) => state.toggle);
  const clear = useProgressStore((state) => state.clear);
  return { completed, toggle, clear };
}
