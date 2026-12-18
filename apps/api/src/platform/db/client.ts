import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export type Database = NodePgDatabase<typeof schema>;

export interface DatabaseOptions {
  ssl?: boolean;
}

export function createDatabase(
  url: string,
  options: DatabaseOptions = {},
): { db: Database; pool: Pool } {
  const pool = new Pool({
    connectionString: url,
    max: 10,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 15_000,
    ...(options.ssl ? { ssl: { rejectUnauthorized: true } } : {}),
  });
  pool.on('error', (error: Error) => {
    console.error('Unexpected idle Postgres client error:', error.message);
  });
  return { db: drizzle(pool, { schema, casing: 'snake_case' }), pool };
}
