import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { VideoLike } from './video-like.entity';
import { Video } from '../videos/video.entity';
import { MatchesService } from '../matches/matches.service';

@Injectable()
export class VideoLikesService {
  constructor(
    @InjectRepository(VideoLike)
    private readonly likeRepo: Repository<VideoLike>,
    @InjectRepository(Video)
    private readonly videoRepo: Repository<Video>,
    private readonly matchesService: MatchesService,
  ) {}

  async like(videoId: string, currentUserId: string): Promise<{ liked: boolean; matched: boolean }> {
    const video = await this.videoRepo.findOne({ where: { id: videoId } });
    if (!video) throw new NotFoundException('Video not found');

    // Can't like your own video
    if (video.userId === currentUserId) return { liked: false, matched: false };

    // Idempotent — already liked
    const existing = await this.likeRepo.findOne({ where: { videoId, userId: currentUserId } });
    if (existing) return { liked: true, matched: false };

    // Create like + increment counter
    await this.likeRepo.save({ videoId, userId: currentUserId });
    await this.videoRepo.increment({ id: videoId }, 'likeCount', 1);

    // Check mutual: has the video owner liked any of currentUser's videos?
    const myVideos = await this.videoRepo.find({
      where: { userId: currentUserId },
      select: ['id'],
    });

    let matched = false;
    if (myVideos.length > 0) {
      const myVideoIds = myVideos.map((v) => v.id);
      const mutualLike = await this.likeRepo.findOne({
        where: { userId: video.userId, videoId: In(myVideoIds) },
      });

      if (mutualLike) {
        await this.matchesService.createIfNotExists(currentUserId, video.userId);
        matched = true;
      }
    }

    return { liked: true, matched };
  }

  async unlike(videoId: string, currentUserId: string): Promise<{ liked: boolean }> {
    const existing = await this.likeRepo.findOne({ where: { videoId, userId: currentUserId } });
    if (!existing) return { liked: false };

    await this.likeRepo.delete({ videoId, userId: currentUserId });
    await this.videoRepo.decrement({ id: videoId }, 'likeCount', 1);
    return { liked: false };
  }

  async getLikedVideoIds(userId: string): Promise<string[]> {
    const likes = await this.likeRepo.find({ where: { userId }, select: ['videoId'] });
    return likes.map((l) => l.videoId);
  }
}
