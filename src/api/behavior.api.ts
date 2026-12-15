import { apiClient } from './client';
import { BehaviorAlert } from '../types/behavior.types';

export const getBehaviorAlert = (actorId: string): Promise<BehaviorAlert> =>
  apiClient.get<BehaviorAlert>(`/behavior/alert/${actorId}`).then((r) => r.data);
