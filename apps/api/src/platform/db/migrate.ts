import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { loadEnv } from '../config/env';
import { createDatabase } from './client';

async function main(): Promise<void> {
  const { db, pool } = createDatabase(loadEnv().DATABASE_URL);
  await migrate(db, { migrationsFolder: 'drizzle' });
  await pool.end();
  console.log('Migrations applied.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
