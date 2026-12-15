import { apiClient } from './client';
import { Video } from '../types/video.types';

export const getFeed = (): Promise<Video[]> =>
  apiClient.get<Video[]>('/videos').then((r) => r.data);

export const getVideosByUser = (userId: string): Promise<Video[]> =>
  apiClient.get<Video[]>(`/videos/user/${userId}`).then((r) => r.data);

export const createVideo = (payload: Omit<Video, 'id' | 'likeCount' | 'commentCount' | 'createdAt'>): Promise<Video> =>
  apiClient.post<Video>('/videos', payload).then((r) => r.data);

export const likeVideo = (videoId: string): Promise<{ liked: boolean; matched: boolean }> =>
  apiClient.post(`/videos/${videoId}/like`).then((r) => r.data);

export const unlikeVideo = (videoId: string): Promise<{ liked: boolean }> =>
  apiClient.delete(`/videos/${videoId}/like`).then((r) => r.data);
