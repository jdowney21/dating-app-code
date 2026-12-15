import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from './video.entity';
import { CreateVideoDto } from './dto/create-video.dto';

const SEED_VIDEOS = [
  {
    userId: '00000000-0000-0000-0000-000000000001',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
    caption: 'Love hiking on weekends 🌿 always down for an adventure',
  },
  {
    userId: '00000000-0000-0000-0000-000000000002',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
    caption: 'Coffee shop mornings ☕ bookworm by night 📚',
  },
];

@Injectable()
export class VideosService implements OnModuleInit {
  constructor(
    @InjectRepository(Video)
    private readonly videoRepo: Repository<Video>,
  ) {}

  async onModuleInit() {
    const count = await this.videoRepo.count();
    if (count === 0) {
      await this.videoRepo.save(SEED_VIDEOS);
    }
  }

  findAll(): Promise<Video[]> {
    return this.videoRepo.find({ order: { createdAt: 'DESC' } });
  }

  findByUser(userId: string): Promise<Video[]> {
    return this.videoRepo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  create(dto: CreateVideoDto): Promise<Video> {
    return this.videoRepo.save(dto);
  }
}
