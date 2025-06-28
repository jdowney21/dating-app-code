import { Controller, Post, Body } from '@nestjs/common';
import { CoachService } from './coach.service';

@Controller('coach')
export class CoachController {
  constructor(private coachService: CoachService) {}

  @Post()
  getAdvice(@Body() body) {
    return this.coachService.getAdvice(body);
  }
}