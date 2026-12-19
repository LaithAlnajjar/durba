import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const password = 'steady practice builds skill';

async function register(page: Page, name: string): Promise<string> {
  const email = `e2e-${name}-${Date.now()}@example.com`;
  const registered = await page.request.post('/api/auth/register', { data: { email, password } });
  expect(registered.ok()).toBe(true);
  return email;
}

/** Health set up, with a goal, a body, fasting dates, a check-in day and the rest timer on. */
async function fillHealth(page: Page) {
  const puts = [
    page.request.put('/api/auth/me/setup', { data: { setUp: ['prep', 'health'], code: 'java' } }),
    page.request.put('/api/health/settings', {
      data: {
        body: { sex: 'male', birthYear: 1998, heightCm: 178, activity: 1.375 },
        kcal: 2200,
        protein: null,
        checkInDay: 5,
        fasting: { start: '2027-02-08', end: '2027-03-09', weighAt: 'before-suhoor' },
        city: null,
        restSeconds: 90,
      },
    }),
    page.request.put(`/api/health/phases/${crypto.randomUUID()}`, {
      data: {
        goal: 'lose',
        start: '2026-01-01',
        end: null,
        targetKg: null,
        ratePerWeek: -0.5,
        proteinPerKg: 2,
        note: '',
      },
    }),
  ];
  for (const response of await Promise.all(puts)) expect(response.ok()).toBe(true);
}

async function expectNoSevereViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const severe = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    severe,
    `${label} has WCAG violations:\n${severe
      .map((v) => `- [${v.impact}] ${v.id}: ${v.help} (${v.nodes[0]?.target.join(' ')})`)
      .join('\n')}`,
  ).toEqual([]);
}

/** Axe in night and day, switched with the page's own theme buttons. */
async function expectBothThemes(page: Page, label: string) {
  for (const theme of ['dark', 'light'] as const) {
    await page
      .getByRole('group', { name: 'Theme' })
      .getByRole('button', { name: theme === 'dark' ? 'Night' : 'Day' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expectNoSevereViolations(page, `${label} (${theme})`);
  }
}

// Signing up is limited to a few a minute, so one account goes through all of it.
test.describe('your account', () => {
  test('a visitor is asked to sign in, can still choose the theme and code language, and axe passes', async ({
    page,
  }) => {
    await page.goto('/you');
    await expect(page.getByRole('link', { name: 'Create an account' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign out' })).toHaveCount(0);
    await page
      .getByRole('group', { name: 'Code language' })
      .getByRole('button', { name: 'Java' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-code', 'java');

    for (const theme of ['dark', 'light'] as const) {
      await page
        .getByRole('group', { name: 'Theme' })
        .getByRole('button', { name: theme === 'dark' ? 'Night' : 'Day' })
        .click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expectNoSevereViolations(page, `/you signed out (${theme})`);
    }
  });

  test('a new account, then one with Health’s settings filled in', async ({ page }) => {
    const email = await register(page, 'you');
    await page.goto('/you');
    await expect(page.getByRole('heading', { name: 'Your account', level: 1 })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();

    const prep = page.locator('#prep');
    const health = page.locator('#health');
    await expect(health.getByRole('link', { name: 'Set up Health' })).toHaveAttribute(
      'href',
      '/health/setup',
    );
    await expect(health.getByText('Not used yet')).toHaveCount(1);
    await expectBothThemes(page, '/you new account');

    // Choosing a code language here is kept on the account, and lights Prep's window.
    const code = prep.getByRole('group', { name: 'Code language' });
    await code.getByRole('button', { name: 'TypeScript' }).click();
    await expect(code.getByRole('button', { name: 'TypeScript' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(prep.getByText('In use')).toHaveCount(1);
    await expect
      .poll(async () => (await (await page.request.get('/api/auth/me')).json()).setup.code)
      .toBe('typescript');

    // The theme changes at once and stays.
    const theme = page.getByRole('group', { name: 'Theme' });
    await theme.getByRole('button', { name: 'Day' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(theme.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // With Health set up, each setting shows what it is and leads to where it changes.
    await fillHealth(page);
    await page.reload();
    await expect(health.getByRole('link', { name: /Goal\s*Lose fat/ })).toHaveAttribute(
      'href',
      '/health/goal',
    );
    await expect(health.getByRole('link', { name: /Daily targets\s*2,200 kcal/ })).toBeVisible();
    await expect(health.getByRole('link', { name: /Your body\s*178 cm/ })).toBeVisible();
    await expect(health.getByRole('link', { name: /Fasting mode\s*8 Feb to 9 Mar/ })).toBeVisible();
    await expect(health.getByRole('link', { name: /Weekly check-in\s*Fridays/ })).toHaveAttribute(
      'href',
      '/health/check-in',
    );
    await expect(health.getByRole('link', { name: /Rest timer\s*1 min 30 s/ })).toBeVisible();
    await expect(health.getByRole('link', { name: 'Set up Health again' })).toBeVisible();
    await expect(prep.getByRole('button', { name: 'Java' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expectBothThemes(page, '/you with data');

    await page.getByRole('button', { name: /Durba/ }).click();
    await expect(page.getByRole('link', { name: 'Account' }).first()).toBeVisible();
    await expectNoSevereViolations(page, 'room switcher on /you');
    await page.keyboard.press('Escape');

    // It fits a phone without scrolling sideways.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    await expect(health.getByText('Lose fat')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Each room's switcher leads to its own settings here.
    await page.goto('/health/train');
    await page.getByRole('button', { name: /Durba/ }).click();
    await page.getByRole('link', { name: 'Health settings' }).click();
    await expect(page).toHaveURL(/\/you#health$/);

    await page.goto('/learn');
    await page.getByRole('button', { name: /Durba/ }).click();
    await page.getByRole('link', { name: 'Prep settings' }).click();
    await expect(page).toHaveURL(/\/you#prep$/);
    await expect(page.getByRole('group', { name: 'Code language' })).toBeInViewport();

    await page.goto('/you');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
