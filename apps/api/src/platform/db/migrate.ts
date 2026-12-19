import { type Env, loadEnv } from '../config/env';
import { createDatabase } from './client';
import { applyMigrations } from './migrations';

/** `pnpm db:migrate`, and the first step of `pnpm dev`, which stops there if this fails. */
async function main(): Promise<void> {
  let env: Env;
  try {
    env = loadEnv();
  } catch (error) {
    console.error(`${(error as Error).message}\nNo apps/api/.env yet? Run \`pnpm setup:env\`.`);
    process.exit(1);
  }
  const { db, pool } = createDatabase(env.DATABASE_URL, { ssl: env.DATABASE_SSL });
  try {
    const applied = await applyMigrations(db);
    console.log(
      applied === 0
        ? 'Database is up to date.'
        : `Applied ${applied} migration${applied === 1 ? '' : 's'}.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error('Could not migrate the database:', error);
  process.exit(1);
});
