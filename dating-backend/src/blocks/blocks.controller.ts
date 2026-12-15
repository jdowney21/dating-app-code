import { Controller, Post, Delete, Get, Param } from '@nestjs/common';
import { BlocksService } from './blocks.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
export class BlocksController {
  constructor(private readonly blocksService: BlocksService) {}

  @Post(':id/block')
  block(@Param('id') blockedId: string, @CurrentUser() userId: string) {
    return this.blocksService.block(userId, blockedId);
  }

  @Delete(':id/block')
  unblock(@Param('id') blockedId: string, @CurrentUser() userId: string) {
    return this.blocksService.unblock(userId, blockedId);
  }

  @Get('blocked')
  getBlockedIds(@CurrentUser() userId: string) {
    return this.blocksService.getBlockedIds(userId);
  }
}
