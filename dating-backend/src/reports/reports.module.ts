import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Report } from './report.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { BehaviorModule } from '../behavior/behavior.module';

@Module({
  imports: [TypeOrmModule.forFeature([Report]), BehaviorModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
