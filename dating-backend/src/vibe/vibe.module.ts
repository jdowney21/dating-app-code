import { Module } from '@nestjs/common';
import { VibeController } from './vibe.controller';
import { VibeService } from './vibe.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import Vibe from './vibe.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vibe])],
  controllers: [VibeController],
  providers: [VibeService],
})
export class VibeModule {}
