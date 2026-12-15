import { Platform } from 'react-native';
import { apiClient } from './client';
import { Video } from '../types/video.types';

export const uploadVideo = async (uri: string, caption: string): Promise<Video> => {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    // On web, expo-image-picker returns a blob: URL — fetch it and wrap as a File
    const response = await fetch(uri);
    const blob = await response.blob();
    formData.append('video', new File([blob], 'video.mp4', { type: 'video/mp4' }));
  } else {
    // On native, React Native FormData accepts this object shape
    formData.append('video', { uri, name: 'video.mp4', type: 'video/mp4' } as any);
  }

  formData.append('caption', caption);

  return apiClient
    .post<Video>('/videos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);
};
