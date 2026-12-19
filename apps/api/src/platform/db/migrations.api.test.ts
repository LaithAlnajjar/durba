import { readFileSync } from 'node:fs';
import { Client } from 'pg';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createDatabase } from './client';
import { applyMigrations } from './migrations';

const journal = JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8')) as {
  entries: unknown[];
};

// A database of its own, empty, next to the one the tests use.
const url = new URL(process.env.DATABASE_URL ?? '');
const admin = url.href;
url.pathname = `${url.pathname.slice(1)}_migrations`;

async function asAdmin(query: string): Promise<void> {
  const client = new Client({ connectionString: admin });
  await client.connect();
  await client.query(query);
  await client.end();
}

beforeAll(async () => {
  await asAdmin(`drop database if exists "${url.pathname.slice(1)}" with (force)`);
  await asAdmin(`create database "${url.pathname.slice(1)}"`);
});
afterAll(() => asAdmin(`drop database if exists "${url.pathname.slice(1)}" with (force)`));

it('applies every migration to an empty database, then has nothing left to do', async () => {
  const { db, pool } = createDatabase(url.href);
  try {
    expect(await applyMigrations(db)).toBe(journal.entries.length);
    expect(await applyMigrations(db)).toBe(0);
  } finally {
    await pool.end();
  }
});
