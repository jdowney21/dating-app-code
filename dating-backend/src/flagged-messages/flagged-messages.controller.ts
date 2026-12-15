import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { FlaggedMessagesService } from './flagged-messages.service';
import { CreateFlaggedMessageDto } from './dto/create-flagged-message.dto';
import { UpdateFlaggedMessageDto } from './dto/update-flagged-message.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('flagged-messages')
export class FlaggedMessagesController {
  constructor(private readonly service: FlaggedMessagesService) {}

  @Get()
  findMine(@CurrentUser() userId: string) {
    return this.service.findByUser(userId);
  }

  @Post()
  create(@CurrentUser() userId: string, @Body() dto: CreateFlaggedMessageDto) {
    return this.service.create(userId, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFlaggedMessageDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
