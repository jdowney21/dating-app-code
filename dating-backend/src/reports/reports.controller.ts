import { Controller, Post, Body, Param } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post(':id/report')
  report(
    @Param('id') reportedId: string,
    @CurrentUser() userId: string,
    @Body() dto: CreateReportDto,
  ) {
    return this.reportsService.create(userId, reportedId, dto);
  }
}
