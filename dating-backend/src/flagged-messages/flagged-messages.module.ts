import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlaggedMessage } from './flagged-message.entity';
import { FlaggedMessagesController } from './flagged-messages.controller';
import { FlaggedMessagesService } from './flagged-messages.service';
import { BehaviorModule } from '../behavior/behavior.module';

@Module({
  imports: [TypeOrmModule.forFeature([FlaggedMessage]), BehaviorModule],
  controllers: [FlaggedMessagesController],
  providers: [FlaggedMessagesService],
})
export class FlaggedMessagesModule {}
