import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const apiDir = resolve(import.meta.dirname, '../../api');
const requireFromApi = createRequire(resolve(apiDir, 'package.json'));
const { Client } = requireFromApi('pg');

const baseUrl =
  process.env.E2E_DATABASE_URL ??
  process.env.DATABASE_URL ??
  'postgresql://lt:lt_dev_password@127.0.0.1:5442/life_tracker_e2e';

const targetUrl = new URL(baseUrl);
const dbName = targetUrl.pathname.replace(/^\//, '') || 'life_tracker_e2e';
const adminUrl = new URL(baseUrl);
adminUrl.pathname = '/postgres';

async function prepareDatabase() {
  const client = new Client({ connectionString: adminUrl.toString() });
  await client.connect();
  try {
    const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
    await client.query(
      `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
      [safeName],
    );
    await client.query(`DROP DATABASE IF EXISTS "${safeName}"`);
    await client.query(`CREATE DATABASE "${safeName}"`);
  } finally {
    await client.end();
  }
}

await prepareDatabase();

const env = {
  ...process.env,
  DATABASE_URL: targetUrl.toString(),
  HOST: process.env.HOST ?? '127.0.0.1',
  PORT: process.env.PORT ?? '4100',
  ALLOW_REGISTRATION: 'true',
  COOKIE_SECURE: 'false',
};

execFileSync(process.execPath, ['dist/platform/db/migrate.js'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
});

const server = spawn(process.execPath, ['dist/main.js'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}

server.on('exit', (code) => process.exit(code ?? 0));
