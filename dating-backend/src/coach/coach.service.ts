import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  COACH_PROVIDER,
  CoachAdvice,
  type CoachProvider,
} from './coach-provider.interface';
import { CoachRequestDto } from './dto/coach-request.dto';

@Injectable()
export class CoachService {
  constructor(
    @Inject(COACH_PROVIDER) private readonly provider: CoachProvider,
  ) {}

  getAdvice(body: CoachRequestDto): Promise<CoachAdvice> {
    const message =
      typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message) {
      throw new BadRequestException('message is required');
    }
    const premium = body.premium === true;
    return this.provider.getAdvice({
      message,
      premium,
      vibeHistory: premium ? body.vibeHistory : undefined,
    });
  }
}
