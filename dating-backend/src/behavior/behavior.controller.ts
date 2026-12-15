import { Controller, Get, Param } from '@nestjs/common';
import { BehaviorService } from './behavior.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('behavior')
export class BehaviorController {
  constructor(private readonly behaviorService: BehaviorService) {}

  @Get('alert/:actorId')
  getAlert(@Param('actorId') actorId: string) {
    return this.behaviorService.getAlert(actorId);
  }

  @Get('summary')
  getSummary(@CurrentUser() userId: string) {
    return this.behaviorService.getSummary(userId);
  }
}
