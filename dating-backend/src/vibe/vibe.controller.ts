// src/vibe/vibe.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { VibeService } from './vibe.service';
import { CreateVibeDto } from './dto/create-vibe.dto';

@Controller('vibe')
export class VibeController {
  constructor(private readonly vibeService: VibeService) {}

  @Post()
  create(@Body() createVibeDto: CreateVibeDto) {
    return this.vibeService.create(createVibeDto);
  }
}
