import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from '../messages/message.entity';
import { MatchEntity } from '../matches/match.entity';
import { Block } from '../blocks/block.entity';
import { Report } from '../reports/report.entity';
import { CoachingInsight } from '../growth/entities/coaching-insight.entity';
import { PreferencesModule } from '../preferences/preferences.module';
import { BehavioralObservation } from './entities/behavioral-observation.entity';
import { ReciprocityMetric } from './entities/reciprocity-metric.entity';
import { RelationshipAnalyticsService } from './relationship-analytics.service';
import { RelationshipAnalyticsController } from './relationship-analytics.controller';

/**
 * Reads existing message/match/block/report tables (read-only, metadata
 * columns only) and writes only its own two tables.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Message,
      MatchEntity,
      Block,
      Report,
      CoachingInsight,
      BehavioralObservation,
      ReciprocityMetric,
    ]),
    PreferencesModule,
  ],
  controllers: [RelationshipAnalyticsController],
  providers: [RelationshipAnalyticsService],
  exports: [RelationshipAnalyticsService],
})
export class RelationshipAnalyticsModule {}
