import { apiClient } from './client';
import { Message, FlaggedMessage } from '../types/message.types';

export const getMessages = (matchId: string): Promise<Message[]> =>
  apiClient.get<Message[]>(`/messages/${matchId}`).then((r) => r.data);

export const sendMessage = (payload: Pick<Message, 'matchId' | 'senderId' | 'text'>): Promise<Message> =>
  apiClient.post<Message>('/messages', payload).then((r) => r.data);

export const heartMessage = (id: string): Promise<Message> =>
  apiClient.patch<Message>(`/messages/${id}/heart`).then((r) => r.data);

// GET uses @CurrentUser on backend — no userId in URL
export const getFlaggedMessages = (): Promise<FlaggedMessage[]> =>
  apiClient.get<FlaggedMessage[]>('/flagged-messages').then((r) => r.data);

export const flagMessage = (payload: {
  messageId: string;
  messageText: string;
  matchName: string;
  category?: string;
  actorId?: string;
  matchId?: string;
}): Promise<FlaggedMessage> =>
  apiClient.post<FlaggedMessage>('/flagged-messages', payload).then((r) => r.data);

export const unflagMessage = (id: string): Promise<void> =>
  apiClient.delete(`/flagged-messages/${id}`).then(() => undefined);
