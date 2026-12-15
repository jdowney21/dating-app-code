import { apiClient } from './client';
import { User } from '../types/user.types';

export const getMe = (): Promise<User> =>
  apiClient.get<User>('/users/me').then((r) => r.data);
