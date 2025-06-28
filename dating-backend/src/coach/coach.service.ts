import { Injectable } from '@nestjs/common';

@Injectable()
export class CoachService {
  getAdvice(data) {
    if (data.premium && data.vibeData) {
      return {
        advice: `Your vibe feedback shows flagged words: ${data.vibeData.join(', ')}. Adjust your tone and stay focused.`,
      };
    }
    return {
      advice: 'Reflect on what you enjoyed and what felt off. What would you change next time?',
    };
  }
}