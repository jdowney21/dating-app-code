export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  order: number;
  isPremium: boolean;
  estimatedMinutes: number;
  completed: boolean;
}

export interface LessonProgress {
  completed: number;
  total: number;
}
