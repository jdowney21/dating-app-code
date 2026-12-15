import { BehaviorEventType } from '../behavioral-event.entity';

export class LogEventDto {
  actorId: string;
  eventType: BehaviorEventType;
  severity: number;
  matchId?: string;
}
