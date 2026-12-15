import { useState, useEffect, useCallback } from 'react';
import { Lesson, LessonProgress } from '../types/lesson.types';
import { getLessons, getLessonProgress, completeLesson } from '../api/lessons.api';

export function useLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<LessonProgress>({ completed: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [lessonData, progressData] = await Promise.all([getLessons(), getLessonProgress()]);
    setLessons(lessonData);
    setProgress(progressData);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const markComplete = useCallback(async (id: string) => {
    await completeLesson(id);
    setLessons((prev) => prev.map((l) => (l.id === id ? { ...l, completed: true } : l)));
    setProgress((prev) => ({ ...prev, completed: prev.completed + 1 }));
  }, []);

  return { lessons, progress, loading, markComplete };
}
