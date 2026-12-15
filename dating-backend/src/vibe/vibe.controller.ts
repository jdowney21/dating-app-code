import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { VibeService } from './vibe.service';
import { CreateVibeDto } from './dto/create-vibe.dto';

@Controller('vibe')
export class VibeController {
  constructor(private readonly vibeService: VibeService) {}

  @Post()
  create(@Body() createVibeDto: CreateVibeDto) {
    return this.vibeService.create(createVibeDto);
  }

  @Get()
  findAll(
    @Query('recipientId', new ParseIntPipe({ optional: true }))
    recipientId?: number,
  ) {
    return this.vibeService.findAll(recipientId);
  }
}
