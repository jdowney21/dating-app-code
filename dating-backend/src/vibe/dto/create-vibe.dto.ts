export class CreateVibeDto {
  matchId: number;
  senderId: number;
  recipientId: number;
  message: string;
  isPublic: boolean;
}
