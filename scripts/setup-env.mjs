// Writes apps/api/.env and apps/web/.env with one shared AUTH_SECRET. Never overwrites existing files.
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

const secret = randomBytes(32).toString('base64url');
const files = {
  'apps/api/.env': [
    'DATABASE_URL=postgres://lt:lt_dev_password@localhost:5442/life_tracker',
    `AUTH_SECRET=${secret}`,
    'PORT=4100',
    'COOKIE_SECURE=false',
  ],
  'apps/web/.env': [`AUTH_SECRET=${secret}`, 'API_URL=http://127.0.0.1:4100'],
};

for (const [path, lines] of Object.entries(files)) {
  if (existsSync(path)) {
    console.log(`kept     ${path} (already exists)`);
    continue;
  }
  writeFileSync(path, `${lines.join('\n')}\n`, { mode: 0o600 });
  console.log(`created  ${path}`);
}
