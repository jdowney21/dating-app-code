import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { Block } from '../blocks/block.entity';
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
    @InjectRepository(Block)
    private readonly blockRepo: Repository<Block>,
  ) {}

  async onModuleInit() {
    const count = await this.videoRepo.count();
    if (count === 0) {
      await this.videoRepo.save(SEED_VIDEOS);
    }
  }

  /** Feed for the current user, hiding anyone they blocked or who blocked them. */
  async findAll(currentUserId: string): Promise<Video[]> {
    const blocks = await this.blockRepo.find({
      where: [{ blockerId: currentUserId }, { blockedId: currentUserId }],
    });
    const hidden = blocks.map((b) =>
      b.blockerId === currentUserId ? b.blockedId : b.blockerId,
    );
    return this.videoRepo.find({
      where: hidden.length ? { userId: Not(In(hidden)) } : {},
      order: { createdAt: 'DESC' },
    });
  }

  findByUser(userId: string): Promise<Video[]> {
    return this.videoRepo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  create(dto: CreateVideoDto): Promise<Video> {
    return this.videoRepo.save(dto);
  }
}
