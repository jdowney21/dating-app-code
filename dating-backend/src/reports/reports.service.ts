import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report, ReportReason } from './report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { BehaviorService } from '../behavior/behavior.service';
import { BehaviorEventType } from '../behavior/behavioral-event.entity';

const REASON_TO_EVENT: Record<ReportReason, BehaviorEventType> = {
  harassment:        'insult_rejection',
  sexual_content:    'sexual_opener',
  threatening:       'threatening',
  fake_profile:      'reported',
  spam:              'reported',
  underage:          'reported',
  other:             'reported',
};

const REASON_SEVERITY: Record<ReportReason, number> = {
  harassment:     2,
  sexual_content: 2,
  threatening:    3,
  fake_profile:   2,
  spam:           1,
  underage:       3,
  other:          1,
};

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepo: Repository<Report>,
    private readonly behaviorService: BehaviorService,
  ) {}

  async create(reporterId: string, reportedId: string, dto: CreateReportDto): Promise<Report> {
    const report = await this.reportRepo.save({ reporterId, reportedId, ...dto });
    await this.behaviorService.log(
      reportedId,
      reporterId,
      REASON_TO_EVENT[dto.reason] ?? 'reported',
      REASON_SEVERITY[dto.reason] ?? 1,
    );
    return report;
  }
}
