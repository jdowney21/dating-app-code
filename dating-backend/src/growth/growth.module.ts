import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersonalGrowthGoal } from './entities/personal-growth-goal.entity';
import { BurnoutCheckin } from './entities/burnout-checkin.entity';
import { CoachingInsight } from './entities/coaching-insight.entity';
import { GrowthSettings } from './entities/growth-settings.entity';
import { GrowthService } from './growth.service';
import { GrowthController } from './growth.controller';
import { ReadinessModule } from '../readiness/readiness.module';
import { PreferencesModule } from '../preferences/preferences.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PersonalGrowthGoal,
      BurnoutCheckin,
      CoachingInsight,
      GrowthSettings,
    ]),
    ReadinessModule,
    PreferencesModule,
  ],
  controllers: [GrowthController],
  providers: [GrowthService],
  exports: [GrowthService],
})
export class GrowthModule {}
