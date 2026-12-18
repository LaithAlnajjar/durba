import { expect, test } from '@playwright/test';

test.describe('visitor experience, security headers, PWA, theme, and search', () => {
  test('serves visitor landing at / with bilingual Arabic signs and security headers', async ({
    page,
  }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    // Security headers on web responses
    const headers = response?.headers() ?? {};
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-powered-by']).toBeUndefined();

    // Landing hero + Arabic brand mark + Arabic street signs
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[lang="ar"][dir="rtl"]').first()).toBeVisible();
    await expect(page.getByText('دُرْبَة')).toBeVisible();

    // Step through the interactive rain-between-roofs walkthrough on the landing page
    const nextRoof = page.getByRole('button', { name: 'Next roof' });
    await expect(nextRoof).toBeVisible();
    await nextRoof.click();
    await expect(page.getByRole('button', { name: 'Back' })).toBeEnabled();
  });

  test('exposes health, PWA manifest, service worker, robots, and offline fallback', async ({
    request,
  }) => {
    const healthz = await request.get('/healthz');
    expect(healthz.status()).toBe(200);
    expect(await healthz.json()).toEqual({ status: 'ok' });

    const apiLive = await request.get('/api/health/live');
    expect(apiLive.status()).toBe(200);
    expect(apiLive.headers()['x-powered-by']).toBeUndefined();

    const apiReady = await request.get('/api/health/ready');
    expect(apiReady.status()).toBe(200);

    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = (await manifestRes.json()) as {
      name: string;
      display: string;
      icons: { src: string; sizes: string }[];
    };
    expect(manifest.name).toBe('Durba');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((i) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons.some((i) => i.sizes === '512x512')).toBe(true);

    const swRes = await request.get('/sw.js');
    expect(swRes.status()).toBe(200);
    expect(swRes.headers()['cache-control']).toContain('no-cache');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain('Disallow: /');

    const offlineRes = await request.get('/offline');
    expect(offlineRes.status()).toBe(200);
    expect(await offlineRes.text()).toContain('offline');
  });

  test('persists light and dark theme toggle across reloads', async ({ page }) => {
    await page.goto('/learn');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: /use light theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: /use dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('searches guides via dialog and navigates to Manacher chapter', async ({ page }) => {
    await page.goto('/learn');
    await page.getByRole('button', { name: /search/i }).click();

    const input = page.getByRole('combobox', { name: /search guides/i });
    await expect(input).toBeVisible();
    await input.fill('manacher');

    const hit = page.locator('#search-results [role="option"]').first();
    await expect(hit).toBeVisible();
    await hit.click();

    await expect(page).toHaveURL(/\/learn\/string-algorithms\/manacher/);
    await expect(page.locator('.sign [lang="ar"][dir="rtl"]')).toContainText('خوارزميات النصوص');
  });
});
