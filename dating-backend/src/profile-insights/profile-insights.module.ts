import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Block } from '../blocks/block.entity';
import { PreferencesModule } from '../preferences/preferences.module';
import { RelationshipAnalyticsModule } from '../relationship-analytics/relationship-analytics.module';
import { ProfileInsight } from './entities/profile-insight.entity';
import { InsightAppeal } from './entities/insight-appeal.entity';
import { ProfileInsightsService } from './profile-insights.service';
import { ProfileInsightsController } from './profile-insights.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProfileInsight, InsightAppeal, Block]),
    PreferencesModule,
    RelationshipAnalyticsModule,
  ],
  controllers: [ProfileInsightsController],
  providers: [ProfileInsightsService],
})
export class ProfileInsightsModule {}
