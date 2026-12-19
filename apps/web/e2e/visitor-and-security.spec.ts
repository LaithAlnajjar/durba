import { expect, test } from '@playwright/test';

test.describe('visitor experience, security headers, PWA, theme, and search', () => {
  test('serves the homepage at / with the meaning of the name and security headers', async ({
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

    // The headline, the name in Arabic and what it means, and a way in
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Get good at hard things by coming back to them',
    );
    await expect(page.locator('.hp-word-arabic[lang="ar"][dir="rtl"]')).toHaveText('دُرْبَة');
    await expect(page.getByText(/skill gained through practice/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Create your account' }).first()).toHaveAttribute(
      'href',
      '/register',
    );
    await expect(page.getByRole('heading', { name: 'Two rooms. One key.' })).toBeVisible();

    // Shared links get a card with a picture
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/og\.png$/,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    // The rain question can be stepped through
    const nextRoof = page.getByRole('button', { name: 'Next roof' });
    await nextRoof.click();
    await expect(page.getByRole('button', { name: 'Back' })).toBeEnabled();

    // Logging a sample set works and sends nothing
    const sent: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/api/')) sent.push(r.url());
    });
    const set = page.getByRole('region', { name: /Squat/ });
    await set.getByRole('button', { name: 'Log set 1' }).click();
    await set.getByRole('button', { name: 'Log set 2' }).click();
    await set.getByRole('button', { name: 'Log set 3' }).click();
    await expect(set.getByText(/Squat done: 8, 8, 7 at 80 kg/)).toBeVisible();
    expect(sent).toEqual([]);

    // The old address of the visitors' page leads here
    await page.goto('/welcome');
    await expect(page).toHaveURL(/\/$/);
  });

  test('shows visitors the rain question at /prep, and asks them to sign up to save', async ({
    page,
  }) => {
    await page.goto('/prep');
    await expect(
      page.getByRole('heading', { level: 1, name: 'How much rain stays on the roofs?' }),
    ).toBeVisible();
    await expect(page.locator('.home-next')).toBeHidden();
    await page.getByRole('button', { name: 'Next roof' }).click();

    await page.goto('/learn/arrays-strings/dynamic-arrays');
    await page.getByRole('button', { name: 'Mark as completed' }).click();
    await expect(page.getByText('Keep it with an account')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register?next=%2Flearn%2Farrays-strings%2Fdynamic-arrays',
    );
    await expect(page.getByRole('link', { name: 'I have one: sign in' })).toHaveAttribute(
      'href',
      '/login?next=%2Flearn%2Farrays-strings%2Fdynamic-arrays',
    );
  });

  test('exposes health, PWA manifest, service worker, robots, and offline fallback', async ({
    request,
  }) => {
    const healthz = await request.get('/healthz');
    expect(healthz.status()).toBe(200);
    expect(await healthz.json()).toEqual({ status: 'ok' });

    const apiLive = await request.get('/api/status/live');
    expect(apiLive.status()).toBe(200);
    expect(apiLive.headers()['x-powered-by']).toBeUndefined();

    const apiReady = await request.get('/api/status/ready');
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
