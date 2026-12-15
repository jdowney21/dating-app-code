import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MatchEntity } from './match.entity';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(MatchEntity)
    private readonly matchRepo: Repository<MatchEntity>,
  ) {}

  findForUser(userId: string): Promise<MatchEntity[]> {
    return this.matchRepo.find({
      where: [{ userId }, { matchedWith: userId }],
      order: { createdAt: 'DESC' },
    });
  }

  async createIfNotExists(userId: string, matchedWith: string): Promise<MatchEntity> {
    const existing = await this.matchRepo.findOne({
      where: [
        { userId, matchedWith },
        { userId: matchedWith, matchedWith: userId },
      ],
    });
    if (existing) return existing;
    return this.matchRepo.save({ userId, matchedWith });
  }
}
