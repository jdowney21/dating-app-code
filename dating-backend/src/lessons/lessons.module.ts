import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from './lesson.entity';
import { UserProgress } from './user-progress.entity';
import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';

@Module({
  imports: [TypeOrmModule.forFeature([Lesson, UserProgress])],
  controllers: [LessonsController],
  providers: [LessonsService],
})
export class LessonsModule {}
