export interface Vibe {
  id: number;
  matchId: number;
  senderId: number;
  recipientId: number;
  message: string;
  isPublic: boolean;
  createdAt: Date;
}