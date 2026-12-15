import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get(':matchId')
  findByMatch(@Param('matchId') matchId: string) {
    return this.messagesService.findByMatch(matchId);
  }

  @Post()
  create(@Body() dto: CreateMessageDto) {
    return this.messagesService.create(dto);
  }

  @Patch(':id/heart')
  toggleHeart(@Param('id') id: string) {
    return this.messagesService.toggleHeart(id);
  }
}
