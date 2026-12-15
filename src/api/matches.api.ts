import { apiClient } from './client';
import { Match } from '../types/match.types';

export const getMatches = (): Promise<Match[]> =>
  apiClient.get<Match[]>('/matches').then((r) => r.data);
