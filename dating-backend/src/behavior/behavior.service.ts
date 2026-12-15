import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BehavioralEvent, BehaviorEventType } from './behavioral-event.entity';
import { UsersService } from '../users/users.service';

const ALERT_MESSAGES: Record<BehaviorEventType, string> = {
  sexual_opener:         'Some users have mentioned this person opens conversations with sexual content.',
  boundary_ignore:       'A few people noted this person can keep pushing after being asked to stop.',
  love_bomb:             'Some users experienced very intense attention very early on.',
  threatening:           'This account has received serious safety concerns from other users.',
  ghost_after_intensity: 'Some users found this person goes intense then suddenly disappears.',
  off_app_push:          'A few people mentioned this person tries to move conversations off the app quickly.',
  insult_rejection:      'Some users reported negative reactions after turning this person down.',
  blocked:               '', // never shown in alerts
  reported:              '', // never shown in alerts
};

const SEVERITY_DEDUCTION: Record<number, number> = { 1: 2, 2: 5, 3: 10 };

const ALERT_THRESHOLD = 2; // unique reporters needed to surface an alert

@Injectable()
export class BehaviorService {
  constructor(
    @InjectRepository(BehavioralEvent)
    private readonly eventRepo: Repository<BehavioralEvent>,
    private readonly usersService: UsersService,
  ) {}

  async log(
    actorId: string,
    reporterId: string,
    eventType: BehaviorEventType,
    severity: number,
    matchId?: string,
  ): Promise<void> {
    // Upsert — one reporter can only log the same type once per actor
    try {
      await this.eventRepo.save({ actorId, reporterId, eventType, severity, matchId });
    } catch {
      // unique constraint hit — already logged, skip
    }
    await this.recalculateCivilityScore(actorId);
  }

  async getAlert(actorId: string): Promise<{ hasAlert: boolean; patterns: { type: string; count: number; message: string }[] }> {
    const events = await this.eventRepo.find({ where: { actorId } });

    // Group by eventType, count unique reporters
    const grouped: Record<string, Set<string>> = {};
    for (const e of events) {
      if (!grouped[e.eventType]) grouped[e.eventType] = new Set();
      grouped[e.eventType].add(e.reporterId);
    }

    const patterns = Object.entries(grouped)
      .filter(([type, reporters]) => reporters.size >= ALERT_THRESHOLD && ALERT_MESSAGES[type as BehaviorEventType])
      .map(([type, reporters]) => ({
        type,
        count: reporters.size,
        message: ALERT_MESSAGES[type as BehaviorEventType],
      }));

    return { hasAlert: patterns.length > 0, patterns };
  }

  async getSummary(actorId: string): Promise<{ events: BehavioralEvent[]; civilityScore: number }> {
    const events = await this.eventRepo.find({ where: { actorId }, order: { createdAt: 'DESC' } });
    const user = await this.usersService.getMe(actorId).catch(() => null);
    return { events, civilityScore: user?.civilityScore ?? 100 };
  }

  private async recalculateCivilityScore(actorId: string): Promise<void> {
    const events = await this.eventRepo.find({ where: { actorId } });

    // Group by eventType, count unique reporters
    const grouped: Record<string, { uniqueReporters: Set<string>; severity: number }> = {};
    for (const e of events) {
      if (!grouped[e.eventType]) grouped[e.eventType] = { uniqueReporters: new Set(), severity: e.severity };
      grouped[e.eventType].uniqueReporters.add(e.reporterId);
    }

    let deduction = 0;
    for (const { uniqueReporters, severity } of Object.values(grouped)) {
      deduction += (SEVERITY_DEDUCTION[severity] ?? 2) * uniqueReporters.size;
    }

    const score = Math.max(0, 100 - deduction);
    await this.usersService.updateCivilityScore(actorId, score);
  }
}
