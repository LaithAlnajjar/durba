import { expect, test } from '@playwright/test';

test.describe('authenticated Durba Prep flows', () => {
  test('registers, reads guide with visualizer, logs problem and design tries, uses roadmap, and signs out/in', async ({
    page,
  }) => {
    const email = `e2e-${Date.now()}@example.com`;
    const password = 'steady practice builds skill';

    // 1. Register on /register and verify password window indicator
    await page.goto('/register');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await expect(page.locator('.facade li[data-lit]')).toHaveCount(12);
    await page.getByRole('button', { name: 'Create account' }).click();

    // A new account goes straight to Prep: nothing to set up before using it.
    await expect(page).toHaveURL(/\/prep$/);

    // Prep's home has the next chapter, with its bilingual topic sign
    await page.goto('/prep');
    await expect(page.locator('.home-next')).toBeVisible();
    await expect(page.locator('.home-next .sign [lang="ar"][dir="rtl"]')).toBeVisible();

    // 2. Guide reading + new A* visualizer + chapter completion persistence
    await page.goto('/learn/shortest-paths/a-star');
    await expect(page.locator('.guide-hero .sign [lang="ar"][dir="rtl"]')).toContainText(
      'أقصر المسارات',
    );

    // The first code Prep shows asks which language you code in, once, and the account keeps it.
    const ask = page
      .getByRole('group', { name: 'Which language do you code in?' })
      .filter({ visible: true })
      .first();
    await expect(ask).toBeVisible();
    await ask.getByRole('button', { name: 'TypeScript' }).click();
    await expect(page.getByRole('group', { name: 'Which language do you code in?' })).toHaveCount(
      0,
    );
    await expect(page.locator('html')).toHaveAttribute('data-code', 'typescript');
    await expect
      .poll(async () => (await (await page.request.get('/api/auth/me')).json()).setup)
      .toEqual({ setUp: ['prep'], code: 'typescript' });
    await page.reload();
    await expect(page.locator('.code-switch').first()).toBeAttached();
    await expect(page.getByRole('group', { name: 'Which language do you code in?' })).toHaveCount(
      0,
    );

    const viz = page.locator('section.viz').first();
    await expect(viz).toBeVisible();
    await viz.focus();
    await page.keyboard.press('ArrowRight');
    await expect(viz.locator('.viz-count')).toContainText('2 of ');

    // Open dry-run table
    const dryRun = page.locator('details.dry-run').first();
    await dryRun.locator('summary').click();
    await expect(dryRun.locator('table')).toBeVisible();

    // Mark chapter as completed, reload, verify persisted, then undo
    await page.getByRole('button', { name: 'Mark as completed' }).click();
    await expect(page.getByText(/Completed on /)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Completed on /)).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('button', { name: 'Mark as completed' })).toBeVisible();

    // 3. Problem bank filtering + attempt logging persistence
    await page.goto('/problems');
    await expect(page.locator('.sign [lang="ar"][dir="rtl"]').first()).toBeVisible();
    await page.getByRole('searchbox', { name: /search problems/i }).fill('Contains Duplicate');
    await page.locator('a[data-problem-link][href="/problems/contains-duplicate"]').click();
    await expect(page).toHaveURL(/\/problems\/contains-duplicate/);
    await expect(page.locator('.sign [lang="ar"][dir="rtl"]')).toContainText('التجزئة');

    await page.getByRole('button', { name: 'Solved it', exact: true }).click();
    await page.getByRole('button', { name: /save/i }).click();
    await expect(page.locator('.attempts li')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('.attempts li')).toHaveCount(1);
    await page.locator('.attempts button[aria-label^="Remove"]').first().click();
    await expect(page.locator('.attempts li')).toHaveCount(0);

    // 4. System design bank (17 designs) + News Feed timer, Q&A, diagram, and scorecard
    await page.goto('/design');
    await expect(page.getByRole('link', { name: /News feed/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Elevator controller/i })).toBeVisible();
    await page.getByRole('link', { name: /News feed/i }).click();
    await expect(page).toHaveURL(/\/design\/news-feed/);

    // Start and pause clock
    await page.getByRole('button', { name: 'Start the clock' }).click();
    await expect(page.getByRole('timer')).toBeVisible();
    await page.getByRole('button', { name: 'Pause' }).click();

    // Score all 7 criteria with 2 points each and save
    const fieldsets = page.locator('fieldset.design-choice');
    const criteriaCount = await fieldsets.count();
    expect(criteriaCount).toBe(7);
    for (let i = 0; i < criteriaCount; i++) {
      await fieldsets.nth(i).locator('input[type="radio"]').nth(2).check();
    }
    await page.getByRole('button', { name: 'Save this try' }).click();
    await expect(page.locator('.design-tries li')).toHaveCount(1);
    await expect(page.locator('.design-tries li').first()).toContainText('14 of 14');

    await page.reload();
    await expect(page.locator('.design-tries li')).toHaveCount(1);
    await page.locator('.design-tries button[aria-label^="Remove"]').first().click();
    await expect(page.locator('.design-tries li')).toHaveCount(0);

    // 5. Roadmap topic dialog with bilingual Arabic street sign
    await page.goto('/roadmap');
    await page.locator('[data-slug="hashing"] a').click();
    const dialog = page.locator('dialog.road-panel');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.sign [lang="ar"][dir="rtl"]')).toContainText('التجزئة');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // 6. Sign out (on You) -> wrong password error -> valid sign in
    await page.goto('/you');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.hp-word-arabic')).toHaveText('دُرْبَة');

    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill('wrong password here');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('#password-error')).toContainText('Email or password is incorrect.');

    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    // Signing in goes back to the room used last.
    await expect(page).toHaveURL(/\/prep$/);

    // 7. The first visit to Health runs its setup; every step can be skipped, and then it's done.
    await page.goto('/health');
    await expect(page).toHaveURL(/\/health\/setup$/);
    await expect(page.getByRole('heading', { name: 'What’s your goal?' })).toBeVisible();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page.getByRole('heading', { name: 'About you' })).toBeVisible();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page.getByRole('heading', { name: 'Your weight today' })).toBeVisible();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page.getByRole('heading', { name: 'Ready to train?' })).toBeVisible();
    await page.getByRole('button', { name: /Later/ }).click();
    await expect(page).toHaveURL(/\/health$/);
    await page.goto('/health/train');
    await expect(page.getByRole('heading', { name: 'Train' })).toBeVisible();
    await expect(page).toHaveURL(/\/health\/train$/);
  });

  test('a visitor sees Health as it is, and a new account can skip all of Health’s setup at once', async ({
    page,
  }) => {
    await page.goto('/health');
    await expect(page.locator('.health-sample')).toContainText('Sample week');
    await expect(page).toHaveURL(/\/health$/);

    const registered = await page.request.post('/api/auth/register', {
      data: {
        email: `e2e-skip-${Date.now()}@example.com`,
        password: 'steady practice builds skill',
      },
    });
    expect(registered.ok()).toBe(true);

    // Any Health page sends a new account to setup first.
    await page.goto('/health/trend');
    await expect(page).toHaveURL(/\/health\/setup$/);
    await page.getByRole('button', { name: 'Skip setup' }).click();
    await expect(page).toHaveURL(/\/health$/);
    await expect(page.getByRole('heading', { name: 'Your first workout' })).toBeVisible();

    // Skipped counts as set up: Health opens as usual from now on.
    await page.goto('/health/trend');
    await expect(page).toHaveURL(/\/health\/trend$/);
  });
});
