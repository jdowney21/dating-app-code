import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsAuditEvent } from './analytics-audit-event.entity';
import { AuditService } from './audit.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AnalyticsAuditEvent])],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
