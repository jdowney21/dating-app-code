import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Block } from './block.entity';
import { BehaviorService } from '../behavior/behavior.service';

@Injectable()
export class BlocksService {
  constructor(
    @InjectRepository(Block)
    private readonly blockRepo: Repository<Block>,
    private readonly behaviorService: BehaviorService,
  ) {}

  async block(blockerId: string, blockedId: string): Promise<{ blocked: boolean }> {
    if (blockerId === blockedId) return { blocked: false };
    const existing = await this.blockRepo.findOne({ where: { blockerId, blockedId } });
    if (existing) return { blocked: true };
    await this.blockRepo.save({ blockerId, blockedId });
    await this.behaviorService.log(blockedId, blockerId, 'blocked', 1);
    return { blocked: true };
  }

  async unblock(blockerId: string, blockedId: string): Promise<{ blocked: boolean }> {
    await this.blockRepo.delete({ blockerId, blockedId });
    return { blocked: false };
  }

  async getBlockedIds(blockerId: string): Promise<string[]> {
    const blocks = await this.blockRepo.find({ where: { blockerId }, select: ['blockedId'] });
    return blocks.map((b) => b.blockedId);
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const record = await this.blockRepo.findOne({ where: { blockerId, blockedId } });
    return !!record;
  }
}
