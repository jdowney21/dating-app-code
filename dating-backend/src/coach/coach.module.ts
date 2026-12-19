import { Module } from '@nestjs/common';
import { CoachController } from './coach.controller';
import { CoachService } from './coach.service';
import { ReflectionsController } from './reflections.controller';
import { ReflectionsService } from './reflections.service';
import { INSIGHT_NARRATOR, TemplateNarrator } from './insight-narrator';
import { GrowthModule } from '../growth/growth.module';
import { RelationshipAnalyticsModule } from '../relationship-analytics/relationship-analytics.module';

@Module({
  imports: [GrowthModule, RelationshipAnalyticsModule],
  controllers: [CoachController, ReflectionsController],
  providers: [
    CoachService,
    ReflectionsService,
    { provide: INSIGHT_NARRATOR, useClass: TemplateNarrator },
  ],
})
export class CoachModule {}
