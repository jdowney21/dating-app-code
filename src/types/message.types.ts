export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  isHearted: boolean;
  createdAt: string;
}

export interface FlaggedMessage {
  id: string;
  userId: string;
  messageId: string;
  messageText: string;
  matchName: string;
  category?: string;
  actorId?: string;
  matchId?: string;
  createdAt: string;
}
