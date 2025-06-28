import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VibeModule } from './vibe/vibe.module';
import { MatchesModule } from './matches/matches.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'datingapp',
      autoLoadEntities: true,
      synchronize: true, // 🔥 Use false in production
    }),
    VibeModule,
    MatchesModule,
    UsersModule,
  ],
})
export class AppModule {}
