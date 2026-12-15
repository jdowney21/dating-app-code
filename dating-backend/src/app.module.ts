import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VibeModule } from './vibe/vibe.module';
import { MatchesModule } from './matches/matches.module';
import { UsersModule } from './users/users.module';
import { CoachModule } from './coach/coach.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'datingapp',
      autoLoadEntities: true,
      // Auto-sync the schema in development only; use migrations in production.
      synchronize: process.env.NODE_ENV !== 'production',
    }),
    VibeModule,
    MatchesModule,
    UsersModule,
    CoachModule,
  ],
})
export class AppModule {}
