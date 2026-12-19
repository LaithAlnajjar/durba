import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const E2E_SECRET = process.env.AUTH_SECRET ?? 'e2e-test-secret-do-not-use-in-production-0000';
// Other ports let several worktrees run the browser tests at once (build the web app with
// API_URL pointing at the same API port).
const WEB_PORT = process.env.E2E_WEB_PORT ?? '3100';
const API_PORT = process.env.E2E_API_PORT ?? '4100';
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${WEB_PORT}`;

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
      url: `http://127.0.0.1:${API_PORT}/status/ready`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        ...process.env,
        AUTH_SECRET: E2E_SECRET,
        HOST: '127.0.0.1',
        PORT: API_PORT,
        ALLOW_REGISTRATION: 'true',
        COOKIE_SECURE: 'false',
      },
    },
    {
      command: 'node e2e/start-web.mjs',
      url: `${BASE_URL}/healthz`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        ...process.env,
        AUTH_SECRET: E2E_SECRET,
        COOKIE_SECURE: 'false',
        PORT: WEB_PORT,
      },
    },
  ],
});
