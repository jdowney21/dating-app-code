import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssessmentVersion } from './entities/assessment-version.entity';
import { AssessmentQuestion } from './entities/assessment-question.entity';
import { RelationshipAssessment } from './entities/relationship-assessment.entity';
import { AssessmentResponse } from './entities/assessment-response.entity';
import { QUESTION_BANK, QUESTION_BANK_VERSION } from './question-bank';
import { SaveResponseDto } from './dto/save-response.dto';
import {
  CategorySummary,
  diffSummaries,
  summarizeAssessment,
} from './readiness-summary';

import {
  decryptOptional,
  encryptOptional,
} from '../common/crypto/field-encryption';
import { ConsentService } from '../consent/consent.service';
import { AuditService } from '../audit/audit.service';

export interface ReadinessSummary {
  status: 'not_started' | 'in_progress' | 'completed';
  assessmentId: string | null;
  progress: { answered: number; total: number };
  categories: CategorySummary[];
  history: {
    id: string;
    status: string;
    startedAt: Date;
    completedAt: Date | null;
  }[];
  changes: ReturnType<typeof diffSummaries>;
  note: string;
}

const SUMMARY_NOTE =
  'These reflect what you told us, in your own words. They are not scores or a diagnosis.';

@Injectable()
export class ReadinessService implements OnModuleInit {
  constructor(
    @InjectRepository(AssessmentVersion)
    private readonly versions: Repository<AssessmentVersion>,
    @InjectRepository(AssessmentQuestion)
    private readonly questions: Repository<AssessmentQuestion>,
    @InjectRepository(RelationshipAssessment)
    private readonly assessments: Repository<RelationshipAssessment>,
    @InjectRepository(AssessmentResponse)
    private readonly responses: Repository<AssessmentResponse>,
    private readonly consent: ConsentService,
    private readonly audit: AuditService,
  ) {}

  async onModuleInit() {
    // Seed the current question-bank version (idempotent; old versions are kept).
    await this.versions.save({
      id: QUESTION_BANK_VERSION,
      description: 'Original question bank',
      active: true,
    });
    await this.questions.save(
      QUESTION_BANK.map((q, i) => ({
        id: `${QUESTION_BANK_VERSION}:${q.id}`,
        versionId: QUESTION_BANK_VERSION,
        questionKey: q.id,
        category: q.category,
        format: q.format,
        prompt: q.prompt,
        multi: !!q.multi,
        options: q.options,
        order: i,
      })),
    );
    this.consent.onWithdraw('readiness.assessment', (userId) =>
      this.deleteAllForUser(userId),
    );
  }

  listQuestions(versionId = QUESTION_BANK_VERSION) {
    return this.questions.find({
      where: { versionId },
      order: { order: 'ASC' },
    });
  }

  private aad(userId: string, questionKey: string) {
    return `readiness:${userId}:${questionKey}`;
  }

  private async owned(userId: string, id: string) {
    const a = await this.assessments.findOne({ where: { id, userId } });
    // 404 (not 403) so other users cannot learn that an assessment exists.
    if (!a) throw new NotFoundException();
    return a;
  }

  async start(userId: string) {
    const existing = await this.assessments.findOne({
      where: { userId, status: 'in_progress' },
      order: { startedAt: 'DESC' },
    });
    if (existing) return this.getAssessment(userId, existing.id);
    const created = await this.assessments.save({
      userId,
      versionId: QUESTION_BANK_VERSION,
    });
    await this.audit.log(userId, 'readiness.assessment_started', created.id);
    return this.getAssessment(userId, created.id);
  }

  async getAssessment(userId: string, id: string) {
    const a = await this.owned(userId, id);
    const rows = await this.responses.find({ where: { assessmentId: id } });
    return {
      ...a,
      responses: rows.map((r) => ({
        questionKey: r.questionKey,
        optionIds: r.optionIds,
        reflection: decryptOptional(
          r.reflectionCiphertext,
          this.aad(userId, r.questionKey),
        ),
        skipped: r.skipped,
        correctedAt: r.correctedAt,
        updatedAt: r.updatedAt,
      })),
    };
  }

  async saveResponse(
    userId: string,
    id: string,
    questionKey: string,
    dto: SaveResponseDto,
  ) {
    const a = await this.owned(userId, id);
    const q = await this.questions.findOne({
      where: { versionId: a.versionId, questionKey },
    });
    if (!q) throw new NotFoundException('Unknown question');

    const optionIds = dto.skipped ? [] : (dto.optionIds ?? []);
    const valid = new Set(q.options.map((o) => o.id));
    if (optionIds.some((o) => !valid.has(o)))
      throw new BadRequestException('Unknown option');
    if (!q.multi && optionIds.length > 1)
      throw new BadRequestException('Choose one option');
    if (q.format === 'reflection' && optionIds.length)
      throw new BadRequestException('Reflection takes text only');

    const existing = await this.responses.findOne({
      where: { assessmentId: id, questionKey },
    });
    const row = {
      ...(existing ?? {}),
      assessmentId: id,
      userId,
      questionKey,
      optionIds,
      skipped: !!dto.skipped,
      reflectionCiphertext: dto.skipped
        ? null
        : encryptOptional(dto.reflection, this.aad(userId, questionKey)),
      // Editing a completed assessment is a user correction, recorded as such.
      correctedAt:
        a.status === 'completed' ? new Date() : (existing?.correctedAt ?? null),
    };
    await this.responses.save(row);
    return this.getAssessment(userId, id);
  }

  async complete(userId: string, id: string) {
    const a = await this.owned(userId, id);
    if (a.status !== 'completed') {
      await this.assessments.update(id, {
        status: 'completed',
        completedAt: new Date(),
      });
      await this.audit.log(userId, 'readiness.assessment_completed', id);
    }
    return this.getAssessment(userId, id);
  }

  async remove(userId: string, id: string) {
    await this.owned(userId, id);
    await this.responses.delete({ assessmentId: id });
    await this.assessments.delete({ id });
    await this.audit.log(userId, 'readiness.assessment_deleted', id);
  }

  async deleteAllForUser(userId: string) {
    await this.responses.delete({ userId });
    await this.assessments.delete({ userId });
  }

  private async summarize(userId: string, assessment: RelationshipAssessment) {
    const qs = await this.listQuestions(assessment.versionId);
    const rows = await this.responses.find({
      where: { assessmentId: assessment.id, userId },
    });
    return summarizeAssessment(
      qs,
      rows.map((r) => ({
        questionKey: r.questionKey,
        optionIds: r.optionIds,
        hasReflection: !!r.reflectionCiphertext,
        skipped: r.skipped,
      })),
    );
  }

  /** Per-category self-described summary, progress and changes over time. */
  async summary(userId: string): Promise<ReadinessSummary> {
    const all = await this.assessments.find({
      where: { userId },
      order: { startedAt: 'DESC' },
    });
    const latest = all[0];
    if (!latest)
      return {
        status: 'not_started',
        assessmentId: null,
        progress: { answered: 0, total: 0 },
        categories: [],
        history: [],
        changes: [],
        note: SUMMARY_NOTE,
      };
    const categories = await this.summarize(userId, latest);
    const completed = all.filter((a) => a.status === 'completed');
    let changes: ReturnType<typeof diffSummaries> = [];
    if (completed.length >= 2) {
      changes = diffSummaries(
        await this.summarize(userId, completed[1]),
        await this.summarize(userId, completed[0]),
      );
    }
    const answered = categories.reduce((n, c) => n + c.answered, 0);
    const total = categories.reduce((n, c) => n + c.total, 0);
    return {
      status: latest.status,
      assessmentId: latest.id,
      progress: { answered, total },
      categories,
      history: all.map((a) => ({
        id: a.id,
        status: a.status,
        startedAt: a.startedAt,
        completedAt: a.completedAt,
      })),
      changes,
      note: SUMMARY_NOTE,
    };
  }
}
