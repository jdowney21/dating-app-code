import { FlagCategory } from '../flagged-message.entity';

export class UpdateFlaggedMessageDto {
  category?: FlagCategory;
  notes?: string;
}
