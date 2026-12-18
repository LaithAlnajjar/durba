import { spawn } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const webDir = resolve(import.meta.dirname, '..');
const standaloneAppDir = resolve(webDir, '.next/standalone/apps/web');
const standaloneServer = resolve(standaloneAppDir, 'server.js');

if (!existsSync(standaloneServer)) {
  throw new Error('Standalone web build not found. Run `pnpm build` before `pnpm test:e2e`.');
}

cpSync(resolve(webDir, '.next/static'), resolve(standaloneAppDir, '.next/static'), {
  recursive: true,
  force: true,
});
cpSync(resolve(webDir, 'public'), resolve(standaloneAppDir, 'public'), {
  recursive: true,
  force: true,
});

const server = spawn(process.execPath, [standaloneServer], {
  cwd: standaloneAppDir,
  env: {
    ...process.env,
    HOSTNAME: process.env.HOSTNAME ?? '127.0.0.1',
    PORT: process.env.PORT ?? '3100',
  },
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}

server.on('exit', (code) => process.exit(code ?? 0));
