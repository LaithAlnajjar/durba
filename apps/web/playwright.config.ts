import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const E2E_SECRET = process.env.AUTH_SECRET ?? 'e2e-test-secret-do-not-use-in-production-0000';
const BASE_URL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3100';

function resolveChromiumPath(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  if (existsSync(chromium.executablePath())) return undefined;
  for (const candidate of [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

const executablePath = resolveChromiumPath();

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? 'list' : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: [
    {
      command: 'node e2e/start-api.mjs',
      url: 'http://127.0.0.1:4100/health/ready',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        ...process.env,
        AUTH_SECRET: E2E_SECRET,
        HOST: '127.0.0.1',
        PORT: '4100',
        ALLOW_REGISTRATION: 'true',
        COOKIE_SECURE: 'false',
      },
    },
    {
      command: 'node e2e/start-web.mjs',
      url: 'http://127.0.0.1:3100/healthz',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        ...process.env,
        AUTH_SECRET: E2E_SECRET,
        COOKIE_SECURE: 'false',
      },
    },
  ],
});
