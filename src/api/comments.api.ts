import { apiClient } from './client';
import { Comment } from '../types/comment.types';

export const getComments = (videoId: string): Promise<Comment[]> =>
  apiClient.get<Comment[]>(`/comments/${videoId}`).then((r) => r.data);

export const createComment = (payload: Pick<Comment, 'videoId' | 'userId' | 'text'>): Promise<Comment> =>
  apiClient.post<Comment>('/comments', payload).then((r) => r.data);
