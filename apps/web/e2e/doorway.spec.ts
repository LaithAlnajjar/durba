import { expect, test } from '@playwright/test';

const password = 'steady practice builds skill';

test.describe('the doorway: signing in and registering', () => {
  test('says the fault is ours when the server fails, and too many attempts only for a 429', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(`e2e-down-${Date.now()}@example.com`);
    await page.getByLabel('Password', { exact: true }).fill(password);

    await page.route('**/api/auth/login', (route) => route.fulfill({ status: 500, body: '{}' }));
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('#password-error')).toHaveText(
      'Something went wrong on our side. Try again in a moment.',
    );
    await expect(page).toHaveURL(/\/login$/);

    await page.unrouteAll();
    await page.route('**/api/auth/login', (route) => route.fulfill({ status: 429, body: '{}' }));
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('#password-error')).toHaveText(
      'Too many attempts. Wait a minute, then try again.',
    );

    await page.unrouteAll();
    await page.route('**/api/auth/login', (route) => route.abort('internetdisconnected'));
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('#password-error')).toContainText('Can’t reach Durba right now.');
  });

  test('a failed registration says so and keeps what was typed', async ({ page }) => {
    const email = `e2e-down-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.route('**/api/auth/register', (route) => route.fulfill({ status: 503, body: '{}' }));
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('#password-error')).toHaveText(
      'Something went wrong on our side. Try again in a moment.',
    );
    await expect(page.getByLabel('Email')).toHaveValue(email);
    await expect(page.getByRole('button', { name: 'Create account' })).toBeEnabled();
  });

  test('registering goes back to the page you came from', async ({ page }) => {
    const next = '/learn/shortest-paths/a-star';
    await page.goto(`/register?next=${encodeURIComponent(next)}`);
    await page.getByLabel('Email').fill(`e2e-next-${Date.now()}@example.com`);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(new RegExp(`${next}$`));
  });
});
