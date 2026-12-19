import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsAuditEvent } from './analytics-audit-event.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AnalyticsAuditEvent)
    private readonly repo: Repository<AnalyticsAuditEvent>,
  ) {}

  async log(userId: string, action: string, target = ''): Promise<void> {
    await this.repo.insert({ userId, action, target });
  }

  forUser(userId: string) {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
