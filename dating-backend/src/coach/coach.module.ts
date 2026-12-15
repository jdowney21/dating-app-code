import { Module } from '@nestjs/common';
import { CoachController } from './coach.controller';
import { CoachService } from './coach.service';
import { COACH_PROVIDER } from './coach-provider.interface';
import { RuleBasedCoachProvider } from './rule-based-coach.provider';

@Module({
  controllers: [CoachController],
  providers: [
    CoachService,
    // Swap useClass for your own LLM-backed provider when it's ready.
    { provide: COACH_PROVIDER, useClass: RuleBasedCoachProvider },
  ],
})
export class CoachModule {}
