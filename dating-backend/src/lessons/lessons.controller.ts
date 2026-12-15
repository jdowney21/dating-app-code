import { Controller, Get, Post, Param } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  findAll(@CurrentUser() userId: string) {
    return this.lessonsService.findAll(userId);
  }

  @Get('progress')
  getProgress(@CurrentUser() userId: string) {
    return this.lessonsService.getProgress(userId);
  }

  @Post(':id/complete')
  complete(@Param('id') id: string, @CurrentUser() userId: string) {
    return this.lessonsService.complete(id, userId);
  }
}
