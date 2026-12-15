import { Injectable } from '@nestjs/common';
import {
  CoachAdvice,
  CoachInput,
  CoachProvider,
} from './coach-provider.interface';

/** Placeholder coach used until a custom LLM is plugged in. */
@Injectable()
export class RuleBasedCoachProvider implements CoachProvider {
  getAdvice(input: CoachInput): Promise<CoachAdvice> {
    if (input.premium && input.vibeHistory && input.vibeHistory.length > 0) {
      return Promise.resolve({
        advice: `Your past vibe checks flagged: ${input.vibeHistory.join(', ')}. Adjust your tone and stay focused on getting to know them.`,
      });
    }
    return Promise.resolve({
      advice:
        'Reflect on what you enjoyed and what felt off. What would you change next time?',
    });
  }
}
