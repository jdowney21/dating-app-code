import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './database.config';
import { VibeModule } from './vibe/vibe.module';
import { MatchesModule } from './matches/matches.module';
import { UsersModule } from './users/users.module';
import { CoachModule } from './coach/coach.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig()),
    VibeModule,
    MatchesModule,
    UsersModule,
    CoachModule,
  ],
})
export class AppModule {}
