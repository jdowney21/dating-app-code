import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { CurrentUserMiddleware } from './common/middleware/current-user.middleware';
import { VibeModule } from './vibe/vibe.module';
import { MatchesModule } from './matches/matches.module';
import { UsersModule } from './users/users.module';
import { VideosModule } from './videos/videos.module';
import { CommentsModule } from './comments/comments.module';
import { CoachModule } from './coach/coach.module';
import { VideoLikesModule } from './video-likes/video-likes.module';
import { MessagesModule } from './messages/messages.module';
import { FlaggedMessagesModule } from './flagged-messages/flagged-messages.module';
import { LessonsModule } from './lessons/lessons.module';
import { BlocksModule } from './blocks/blocks.module';
import { ReportsModule } from './reports/reports.module';
import { BehaviorModule } from './behavior/behavior.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    VibeModule,
    MatchesModule,
    UsersModule,
    VideosModule,
    CommentsModule,
    CoachModule,
    VideoLikesModule,
    MessagesModule,
    FlaggedMessagesModule,
    LessonsModule,
    BlocksModule,
    ReportsModule,
    BehaviorModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CurrentUserMiddleware).forRoutes('*');
  }
}
