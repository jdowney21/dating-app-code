import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsConsent } from './analytics-consent.entity';
import {
  CONSENT_PURPOSES,
  CONSENT_PURPOSE_KEYS,
  CURRENT_POLICY_VERSION,
  ConsentPurpose,
} from './consent.purposes';
import { AuditService } from '../audit/audit.service';

export type WithdrawalHandler = (userId: string) => Promise<void>;

@Injectable()
export class ConsentService {
  private readonly logger = new Logger(ConsentService.name);
  private readonly handlers = new Map<ConsentPurpose, WithdrawalHandler[]>();

  constructor(
    @InjectRepository(AnalyticsConsent)
    private readonly repo: Repository<AnalyticsConsent>,
    private readonly audit: AuditService,
  ) {}

  /** Modules register how to delete their derived data when consent is withdrawn. */
  onWithdraw(purpose: ConsentPurpose, handler: WithdrawalHandler) {
    const list = this.handlers.get(purpose) ?? [];
    list.push(handler);
    this.handlers.set(purpose, list);
  }

  async getState(userId: string): Promise<Record<ConsentPurpose, boolean>> {
    const rows = await this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    const state = {} as Record<ConsentPurpose, boolean>;
    for (const p of CONSENT_PURPOSE_KEYS) {
      const latest = rows.find((r) => r.purpose === p);
      // Consent given under an older policy version must be re-confirmed.
      state[p] =
        !!latest &&
        latest.granted &&
        latest.policyVersion === CURRENT_POLICY_VERSION;
    }
    return state;
  }

  async describe(userId: string) {
    const state = await this.getState(userId);
    return CONSENT_PURPOSE_KEYS.map((p) => ({
      purpose: p,
      ...CONSENT_PURPOSES[p],
      granted: state[p],
      available: p !== 'analytics.content',
    }));
  }

  async has(userId: string, purpose: ConsentPurpose): Promise<boolean> {
    return (await this.getState(userId))[purpose];
  }

  async set(userId: string, purpose: ConsentPurpose, granted: boolean) {
    if (purpose === 'analytics.content' && granted) {
      // Not offered until content analysis (all-participant consent + model) exists.
      return this.describe(userId);
    }
    const wasGranted = await this.has(userId, purpose);
    await this.repo.save({
      userId,
      purpose,
      granted,
      policyVersion: CURRENT_POLICY_VERSION,
    });
    await this.audit.log(
      userId,
      granted ? 'consent.granted' : 'consent.withdrawn',
      purpose,
    );
    if (!granted && wasGranted) await this.runWithdrawal(userId, purpose);
    return this.describe(userId);
  }

  private async runWithdrawal(userId: string, purpose: ConsentPurpose) {
    for (const handler of this.handlers.get(purpose) ?? []) {
      try {
        await handler(userId);
      } catch (err) {
        // Never log user data; only the failure.
        this.logger.error(
          `Withdrawal handler failed for ${purpose}: ${(err as Error).message}`,
        );
        throw err;
      }
    }
    await this.audit.log(userId, 'consent.derived_data_deleted', purpose);
  }
}
