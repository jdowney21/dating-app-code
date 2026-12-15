import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VideoLike } from './video-like.entity';
import { Video } from '../videos/video.entity';
import { VideoLikesController } from './video-likes.controller';
import { VideoLikesService } from './video-likes.service';
import { MatchesModule } from '../matches/matches.module';

@Module({
  imports: [TypeOrmModule.forFeature([VideoLike, Video]), MatchesModule],
  controllers: [VideoLikesController],
  providers: [VideoLikesService],
})
export class VideoLikesModule {}
