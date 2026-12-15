import { apiClient } from './client';
import { Lesson, LessonProgress } from '../types/lesson.types';

export const getLessons = (): Promise<Lesson[]> =>
  apiClient.get<Lesson[]>('/lessons').then((r) => r.data);

export const getLessonProgress = (): Promise<LessonProgress> =>
  apiClient.get<LessonProgress>('/lessons/progress').then((r) => r.data);

export const completeLesson = (id: string): Promise<void> =>
  apiClient.post(`/lessons/${id}/complete`).then(() => undefined);
