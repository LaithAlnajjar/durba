import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { loadEnv } from '../config/env';
import { createDatabase } from './client';

async function main(): Promise<void> {
  const env = loadEnv();
  const { db, pool } = createDatabase(env.DATABASE_URL, { ssl: env.DATABASE_SSL });
  await migrate(db, { migrationsFolder: 'drizzle' });
  await pool.end();
  console.log('Migrations applied.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
