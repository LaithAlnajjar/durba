import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Database } from './client';

/** Applies the migrations the database hasn't had yet, and says how many that was. */
export async function applyMigrations(db: Database, folder = 'drizzle'): Promise<number> {
  const before = await countApplied(db);
  await migrate(db, { migrationsFolder: folder });
  return (await countApplied(db)) - before;
}

async function countApplied(db: Database): Promise<number> {
  const table = await db.execute<{ found: boolean }>(
    sql`select to_regclass('drizzle.__drizzle_migrations') is not null as found`,
  );
  if (!table.rows[0]?.found) return 0;
  const applied = await db.execute<{ count: number }>(
    sql`select count(*)::int as count from drizzle.__drizzle_migrations`,
  );
  return applied.rows[0]?.count ?? 0;
}
