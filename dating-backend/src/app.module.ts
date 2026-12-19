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
import { FeatureFlagsModule } from './feature-flags/feature-flags.module';
import { AuditModule } from './audit/audit.module';
import { ConsentModule } from './consent/consent.module';
import { ModelVersionsModule } from './model-versions/model-versions.module';
import { ReadinessModule } from './readiness/readiness.module';
import { PreferencesModule } from './preferences/preferences.module';
import { GrowthModule } from './growth/growth.module';
import { RelationshipAnalyticsModule } from './relationship-analytics/relationship-analytics.module';
import { CompatibilityModule } from './compatibility/compatibility.module';
import { ProfileInsightsModule } from './profile-insights/profile-insights.module';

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
    // Relationship readiness (all capabilities behind feature flags, off by default)
    FeatureFlagsModule,
    AuditModule,
    ConsentModule,
    ModelVersionsModule,
    ReadinessModule,
    PreferencesModule,
    GrowthModule,
    RelationshipAnalyticsModule,
    CompatibilityModule,
    ProfileInsightsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CurrentUserMiddleware).forRoutes('*');
  }
}
