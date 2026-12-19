import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const MOBILE_PAGES = [
  '/',
  '/prep',
  '/learn',
  '/learn/dp-grids-strings',
  '/problems',
  '/design/news-feed',
];
const A11Y_PAGES = [
  '/',
  '/prep',
  '/learn',
  '/learn/shortest-paths/a-star',
  '/problems',
  '/design/news-feed',
  '/login',
];

test.describe('mobile responsiveness and WCAG accessibility', () => {
  test('mobile viewport has no horizontal overflow and the same places on every page', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    for (const url of MOBILE_PAGES) {
      await page.goto(url);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${url} should not overflow horizontally at 375px`).toBeLessThanOrEqual(1);
    }

    // Each room has its own places at the bottom; the mark switches rooms.
    await page.goto('/learn');
    const prep = page.getByRole('navigation', { name: 'Prep' });
    await expect(prep).toBeVisible();
    for (const name of ['Home', 'Guides', 'Problems', 'Review', 'Roadmap']) {
      await expect(prep.getByRole('link', { name })).toBeVisible();
    }
    await expect(prep.getByRole('link', { name: 'Guides' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.getByRole('button', { name: /Durba/ }).click();
    await page
      .getByRole('navigation', { name: 'Rooms' })
      .getByRole('link', { name: /Health/ })
      .click();
    await expect(page).toHaveURL(/\/health$/);
    await expect(
      page.getByRole('navigation', { name: 'Health' }).getByRole('link', { name: 'Today' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  for (const theme of ['dark', 'light'] as const) {
    test(`WCAG 2.1 AA axe-core audit passes in ${theme} theme`, async ({ page }) => {
      await page.addInitScript((chosen) => {
        localStorage.setItem('lt:theme', chosen);
      }, theme);

      for (const url of A11Y_PAGES) {
        await page.goto(url);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();

        const severe = results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        );
        expect(
          severe,
          `${url} (${theme}) has WCAG violations:\n${severe
            .map(
              (v) =>
                `- [${v.impact}] ${v.id}: ${v.help} (${v.nodes
                  .slice(0, 3)
                  .map((n) => n.target.join(' '))
                  .join(', ')})`,
            )
            .join('\n')}`,
        ).toEqual([]);
      }
    });
  }
});
