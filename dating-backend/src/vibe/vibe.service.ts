import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Vibe from './vibe.entity';
import { CreateVibeDto } from './dto/create-vibe.dto';

@Injectable()
export class VibeService {
  constructor(
    @InjectRepository(Vibe)
    private readonly vibeRepository: Repository<Vibe>,
  ) {}

  create(data: CreateVibeDto) {
    const vibe = this.vibeRepository.create(data);
    return this.vibeRepository.save(vibe);
  }

  findAll(recipientId?: number) {
    return this.vibeRepository.find({
      where: recipientId !== undefined ? { recipientId } : {},
      order: { createdAt: 'DESC' },
    });
  }
}
