import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './message.entity';
import { CreateMessageDto } from './dto/create-message.dto';

const SEED_MATCH_ID = 'match-jessie-jordan-001';
const SENDER_JESSIE = '00000000-0000-0000-0000-000000000001';
const SENDER_JORDAN = '00000000-0000-0000-0000-000000000002';

const SEED_MESSAGES = [
  { matchId: SEED_MATCH_ID, senderId: SENDER_JESSIE, text: 'Hey! Your video from the coffee shop was so good ☕' },
  { matchId: SEED_MATCH_ID, senderId: SENDER_JORDAN, text: 'Thank you!! That place is my spot, been going every Sunday' },
  { matchId: SEED_MATCH_ID, senderId: SENDER_JESSIE, text: 'Sunday ritual 🙌 I\'m more of a weekday morning person honestly' },
  { matchId: SEED_MATCH_ID, senderId: SENDER_JORDAN, text: 'Ha same energy — have you tried that new spot on 5th?' },
];

@Injectable()
export class MessagesService implements OnModuleInit {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
  ) {}

  async onModuleInit() {
    const count = await this.messageRepo.count();
    if (count === 0) {
      await this.messageRepo.save(SEED_MESSAGES);
    }
  }

  findByMatch(matchId: string): Promise<Message[]> {
    return this.messageRepo.find({ where: { matchId }, order: { createdAt: 'ASC' } });
  }

  create(dto: CreateMessageDto): Promise<Message> {
    return this.messageRepo.save(dto);
  }

  async toggleHeart(id: string): Promise<Message> {
    const message = await this.messageRepo.findOneOrFail({ where: { id } });
    message.isHearted = !message.isHearted;
    return this.messageRepo.save(message);
  }
}
