import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FlaggedMessage, FlagCategory } from './flagged-message.entity';
import { CreateFlaggedMessageDto } from './dto/create-flagged-message.dto';
import { UpdateFlaggedMessageDto } from './dto/update-flagged-message.dto';
import { BehaviorService } from '../behavior/behavior.service';
import { BehaviorEventType } from '../behavior/behavioral-event.entity';

const CATEGORY_TO_EVENT: Partial<Record<FlagCategory, BehaviorEventType>> = {
  boundary_push:  'boundary_ignore',
  sexual_opener:  'sexual_opener',
  love_bomb:      'love_bomb',
  threatening:    'threatening',
  ghosting:       'ghost_after_intensity',
  off_app_request:'off_app_push',
};

const CATEGORY_SEVERITY: Partial<Record<FlagCategory, number>> = {
  boundary_push:  2,
  sexual_opener:  2,
  love_bomb:      1,
  threatening:    3,
  ghosting:       1,
  off_app_request:1,
};

@Injectable()
export class FlaggedMessagesService {
  constructor(
    @InjectRepository(FlaggedMessage)
    private readonly repo: Repository<FlaggedMessage>,
    private readonly behaviorService: BehaviorService,
  ) {}

  findByUser(userId: string): Promise<FlaggedMessage[]> {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async create(userId: string, dto: CreateFlaggedMessageDto): Promise<FlaggedMessage> {
    const saved = await this.repo.save({ ...dto, userId });

    // Auto-log behavioral event if actorId and category are provided
    if (dto.actorId && dto.category && CATEGORY_TO_EVENT[dto.category]) {
      await this.behaviorService.log(
        dto.actorId,
        userId,
        CATEGORY_TO_EVENT[dto.category]!,
        CATEGORY_SEVERITY[dto.category] ?? 1,
        dto.matchId,
      );
    }

    return saved;
  }

  async update(id: string, dto: UpdateFlaggedMessageDto): Promise<FlaggedMessage | null> {
    await this.repo.update(id, dto);
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
