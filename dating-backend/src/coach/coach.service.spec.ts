import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { CoachService } from './coach.service';
import { COACH_PROVIDER } from './coach-provider.interface';
import { RuleBasedCoachProvider } from './rule-based-coach.provider';

describe('CoachService', () => {
  let service: CoachService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        CoachService,
        { provide: COACH_PROVIDER, useClass: RuleBasedCoachProvider },
      ],
    }).compile();
    service = moduleRef.get(CoachService);
  });

  it('rejects an empty message', () => {
    expect(() => service.getAdvice({ message: '  ' })).toThrow(
      BadRequestException,
    );
  });

  it('gives general advice to free users, ignoring vibe history', async () => {
    const res = await service.getAdvice({
      message: 'How did my date go?',
      vibeHistory: ['too intense'],
    });
    expect(res.advice).not.toContain('too intense');
  });

  it('uses vibe history for premium users', async () => {
    const res = await service.getAdvice({
      message: 'How did my date go?',
      premium: true,
      vibeHistory: ['too intense'],
    });
    expect(res.advice).toContain('too intense');
  });
});
