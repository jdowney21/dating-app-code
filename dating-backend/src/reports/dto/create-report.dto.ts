import { ReportReason } from '../report.entity';

export class CreateReportDto {
  reason: ReportReason;
  details?: string;
}
