import { FlagCategory } from '../flagged-message.entity';

export class CreateFlaggedMessageDto {
  messageId: string;
  messageText: string;
  matchName: string;
  category?: FlagCategory;
  notes?: string;
  actorId?: string;  // the person whose behavior is being flagged
  matchId?: string;  // the conversation it happened in
}
