import { Controller, Post, Delete, Param } from '@nestjs/common';
import { VideoLikesService } from './video-likes.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('videos')
export class VideoLikesController {
  constructor(private readonly videoLikesService: VideoLikesService) {}

  @Post(':id/like')
  like(@Param('id') videoId: string, @CurrentUser() userId: string) {
    return this.videoLikesService.like(videoId, userId);
  }

  @Delete(':id/like')
  unlike(@Param('id') videoId: string, @CurrentUser() userId: string) {
    return this.videoLikesService.unlike(videoId, userId);
  }
}
