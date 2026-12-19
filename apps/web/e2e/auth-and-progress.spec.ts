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

    // A new account sets up first: Prep only, code in Python, then Today.
    await expect(page).toHaveURL(/\/start$/);
    await page.getByRole('button', { name: /Interview prep/ }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Python' }).click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Health' }),
    ).toHaveCount(0);

    // Prep's home has the next chapter, with its bilingual topic sign
    await page.goto('/prep');
    await expect(page.locator('.home-next')).toBeVisible();
    await expect(page.locator('.home-next .sign [lang="ar"][dir="rtl"]')).toBeVisible();

    // 2. Guide reading + new A* visualizer + chapter completion persistence
    await page.goto('/learn/shortest-paths/a-star');
    await expect(page.locator('.guide-hero .sign [lang="ar"][dir="rtl"]')).toContainText(
      'أقصر المسارات',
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
    await expect(page.getByText('دُرْبَة')).toBeVisible();

    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill('wrong password here');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('#password-error')).toContainText('Email or password is incorrect.');

    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/$/);
    // Today, for an account that only uses Prep: Prep's line, and nothing of Health.
    await expect(page.locator('main .today-row', { hasText: 'Prep' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Add food' })).toHaveCount(0);
  });
});
