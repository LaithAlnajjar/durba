import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// Health without an account: a sample week in the real pages, and an invitation wherever you'd log.
// Nobody signs up here, because sign-ups are rate limited across the suite.

/** Every request to Health's own API this page makes. A visitor should make none. */
function healthRequests(page: Page): string[] {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.startsWith('/api/health')) sent.push(r.url());
  });
  return sent;
}

const sample = (page: Page) => page.locator('.health-sample');

test.describe('Health for visitors', () => {
  test('shows a sample week on Today, Train, Food and Trend, and asks nothing of the API', async ({
    page,
  }) => {
    const sent = healthRequests(page);
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });

      await page.goto('/health');
      await expect(sample(page)).toContainText('Sample week');
      await expect(sample(page).getByRole('link', { name: 'Sign up' })).toHaveAttribute(
        'href',
        '/register?next=%2Fhealth',
      );
      await expect(page.getByText(/kcal left|over/).first()).toBeVisible();
      await expect(page.getByText(/kg a week|Steady/).first()).toBeVisible();

      await page.goto('/health/train');
      await expect(sample(page)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Lately' })).toBeVisible();
      await expect(page.getByText(/of 4 this week/)).toBeVisible();

      await page.goto('/health/food');
      await expect(sample(page)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Breakfast' })).toBeVisible();
      expect(await page.locator('.food-entry').count()).toBeGreaterThan(1);

      await page.goto('/health/trend');
      await expect(sample(page)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Weigh-ins' })).toBeVisible();
      await expect(page.locator('.trend-main svg').first()).toBeVisible();

      await page.goto('/health/goal');
      await expect(sample(page)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Lose fat' })).toBeVisible();

      for (const url of ['/health', '/health/train', '/health/food', '/health/trend']) {
        await page.goto(url);
        await expect(sample(page)).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${url} should not overflow at ${width}px`).toBeLessThanOrEqual(1);
      }
    }

    expect(sent).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('trying to log asks for an account, and comes back to the same page', async ({ page }) => {
    const sent = healthRequests(page);
    await page.setViewportSize({ width: 375, height: 812 });
    const dialog = page.getByRole('dialog', { name: 'Keep it with an account' });
    const expectPrompt = async (path: string) => {
      await expect(dialog).toBeVisible();
      const next = new URLSearchParams({ next: path });
      await expect(dialog.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
        'href',
        `/register?${next}`,
      );
      await expect(dialog.getByRole('link', { name: 'I have one: sign in' })).toHaveAttribute(
        'href',
        `/login?${next}`,
      );
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
    };

    await page.goto('/health');
    await page.getByRole('link', { name: 'Add food' }).click();
    await expectPrompt('/health');
    await page.getByRole('link', { name: 'Weigh in' }).click();
    await expectPrompt('/health');

    await page.goto('/health/train');
    await page.locator('.train-next').click();
    await expectPrompt('/health/train');
    await expect(page.getByRole('button', { name: 'Log set 1' })).toBeHidden();

    await page.goto('/health/food');
    await page.getByRole('button', { name: 'Add food' }).click();
    await expectPrompt('/health/food');

    await page.goto('/health/trend');
    await page.getByRole('button', { name: /^(Save|Change)$/ }).click();
    await expectPrompt('/health/trend');

    await page.goto('/health/goal');
    await page.getByRole('button', { name: 'New goal' }).click();
    await expectPrompt('/health/goal');

    await page.goto('/health/check-in');
    await page.getByRole('combobox').selectOption({ index: 1 });
    await expectPrompt('/health/check-in');

    expect(sent).toEqual([]);
  });

  test('the sample passes an axe audit in both themes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/health');
    for (const theme of ['dark', 'light'] as const) {
      await page.evaluate((chosen) => localStorage.setItem('lt:theme', chosen), theme);
      for (const url of ['/health', '/health/train', '/health/food', '/health/trend']) {
        await page.goto(url);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(sample(page)).toBeVisible();
        if (url === '/health') {
          await page.getByRole('link', { name: 'Add food' }).click();
          await expect(page.getByRole('dialog')).toBeVisible();
        }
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
