import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const PAGES = [
  '/health',
  '/health/train',
  '/health/food',
  '/health/food?add=1',
  '/health/food/estimate',
  '/health/food/label',
  '/health/food/recipes',
  '/health/trend',
  '/health/goal',
  '/health/check-in',
];

const ACCOUNT = {
  email: `e2e-health-${Date.now()}@example.com`,
  password: 'steady practice builds skill',
};

/**
 * Signs this page in to one account with Health set up and nothing logged. Every test shares it,
 * because signing up is rate limited.
 */
async function emptyAccount(page: Page) {
  const signedIn = await page.request.post('/api/auth/login', { data: ACCOUNT });
  if (signedIn.ok()) return;
  const made = await page.request.post('/api/auth/register', { data: ACCOUNT });
  expect(made.ok()).toBe(true);
  const setUp = await page.request.put('/api/auth/me/setup', { data: { setUp: ['health'] } });
  expect(setUp.ok()).toBe(true);
}

test.describe('Health on a phone and on a desktop', () => {
  test('every page fits the screen, and an empty account is told what goes where', async ({
    page,
  }) => {
    await emptyAccount(page);

    for (const width of [375, 900, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const url of PAGES) {
        await page.goto(url);
        await expect(page.locator('main')).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${url} should not overflow at ${width}px`).toBeLessThanOrEqual(1);
      }
    }

    // On a desktop, Today's log sits beside the lanes, and says what will go there.
    await page.goto('/health');
    const lanes = page.locator('.today-lanes');
    const empty = page.getByRole('heading', { name: 'Nothing logged yet today' });
    await expect(empty).toBeVisible();
    const lanesBox = await lanes.boundingBox();
    const emptyBox = await empty.boundingBox();
    expect(emptyBox && lanesBox && emptyBox.x > lanesBox.x + lanesBox.width).toBe(true);

    // Each empty place leads to its first entry.
    await page.goto('/health/train');
    await expect(page.getByRole('heading', { name: 'Your body map' })).toBeVisible();
    await page.goto('/health/food');
    await expect(page.getByRole('heading', { name: 'Nothing logged today' })).toBeVisible();
    await page.getByRole('button', { name: 'Add food' }).click();
    await expect(page.getByRole('heading', { name: 'Your foods will show here' })).toBeVisible();
    await page.goto('/health/trend');
    await expect(page.getByRole('heading', { name: 'Your trend line starts here' })).toBeVisible();
    await page.goto('/health/food/recipes');
    await expect(page.getByRole('heading', { name: 'No recipes yet' })).toBeVisible();
    await page.getByRole('button', { name: 'New recipe' }).click();
    await expect(page.getByRole('heading', { name: 'New recipe' })).toBeVisible();
    await page.goto('/health/check-in');
    await expect(page.getByRole('heading', { name: 'Your first check-in' })).toBeVisible();

    // On a phone, Today keeps its one column and has no day log.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/health');
    await expect(page.getByRole('heading', { name: 'Your first workout' })).toBeVisible();
    await expect(empty).toBeHidden();
  });

  test('an empty workout leads straight to its first set', async ({ page }) => {
    await emptyAccount(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/health/train?start=empty');
    await expect(page.getByRole('heading', { name: 'An empty workout' })).toBeVisible();
    await page.getByRole('button', { name: 'Add an exercise' }).click();
    await page.getByRole('button', { name: /^Bench press/ }).click();
    await expect(page.getByRole('button', { name: 'Log set 1' })).toBeVisible();
    await page.getByRole('button', { name: 'Log set 1' }).click();
    await expect(page.getByRole('button', { name: 'Log set 2' })).toBeVisible();
  });

  test('Health’s pages pass an axe audit on a desktop, in both themes', async ({ page }) => {
    await emptyAccount(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/health');
    for (const theme of ['dark', 'light'] as const) {
      await page.evaluate((chosen) => localStorage.setItem('lt:theme', chosen), theme);
      for (const url of ['/health', '/health/train', '/health/food', '/health/trend']) {
        await page.goto(url);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('main')).toBeVisible();
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        const severe = results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        );
        expect(
          severe.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          `${url} (${theme})`,
        ).toEqual([]);
      }
    }
  });
});
