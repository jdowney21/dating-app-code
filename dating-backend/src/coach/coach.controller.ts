import { Controller, Post, Body } from '@nestjs/common';
import { CoachService } from './coach.service';
import { CoachRequestDto } from './dto/coach-request.dto';

@Controller('coach')
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Post()
  getAdvice(@Body() body: CoachRequestDto) {
    return this.coachService.getAdvice(body);
  }
}
