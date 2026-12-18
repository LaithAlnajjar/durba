import { existsSync } from 'node:fs';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client } from 'pg';
import { createDatabase } from '../src/platform/db/client';

/**
 * Gives the tests a fresh database of their own, next to the one in DATABASE_URL, so they never
 * touch your data. Each run has its own, so runs side by side don't wipe each other's. It is dropped
 * afterwards.
 */
export default async function setup(): Promise<() => Promise<void>> {
  if (!process.env.DATABASE_URL && existsSync('.env')) process.loadEnvFile('.env');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set (run `pnpm setup:env`)');

  const url = new URL(process.env.DATABASE_URL);
  const name = `${url.pathname.slice(1)}_test_${process.pid}`;
  const client = new Client({ connectionString: url.href });
  await client.connect().catch((cause: unknown) => {
    throw new Error('The API tests need Postgres (run `pnpm db:up`)', { cause });
  });
  await client.query(`drop database if exists "${name}" with (force)`);
  await client.query(`create database "${name}"`);
  await client.end();
  const admin = url.href;

  url.pathname = name;
  const { db, pool } = createDatabase(url.href);
  await migrate(db, { migrationsFolder: 'drizzle' });
  await pool.end();

  process.env.DATABASE_URL = url.href;
  process.env.AUTH_SECRET = 'only-for-tests-only-for-tests-only-for-tests';

  return async () => {
    const client = new Client({ connectionString: admin });
    await client.connect();
    await client.query(`drop database if exists "${name}" with (force)`);
    await client.end();
  };
}
