import { mkdirSync } from 'fs';
import { dirname } from 'path';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Uses Postgres when DB_HOST is set (Docker, production).
 * Otherwise falls back to a local SQLite file (data/dev.sqlite) so the
 * backend runs with no database installed.
 */
export function databaseConfig(): TypeOrmModuleOptions {
  const common = {
    autoLoadEntities: true,
    // Auto-sync the schema in development only; use migrations in production.
    synchronize: process.env.NODE_ENV !== 'production',
  };

  if (process.env.DB_HOST) {
    return {
      ...common,
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'datingapp',
    };
  }

  const location = process.env.SQLITE_FILE || 'data/dev.sqlite';
  mkdirSync(dirname(location), { recursive: true });
  return {
    ...common,
    type: 'sqljs',
    location,
    autoSave: true,
  };
}
