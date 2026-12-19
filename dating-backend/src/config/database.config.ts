import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

const bool = (v: string | undefined, fallback: boolean) =>
  v === undefined ? fallback : v === 'true' || v === '1';

/**
 * DB_SYNCHRONIZE defaults to true so the existing local workflow keeps working.
 * New relationship-readiness tables also have explicit, reversible migrations in
 * src/migrations, so a database can run with DB_SYNCHRONIZE=false and
 * `npm run migration:run` instead. (A baseline migration for the original tables
 * is still a TODO, documented in docs/relationship-readiness-implementation-plan.md.)
 */
export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'datingapp',
  autoLoadEntities: true,
  synchronize: bool(process.env.DB_SYNCHRONIZE, true),
  migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
  migrationsRun: bool(process.env.DB_MIGRATIONS_RUN, false),
};
