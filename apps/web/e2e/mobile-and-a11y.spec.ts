import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const MOBILE_PAGES = ['/', '/learn', '/learn/dp-grids-strings', '/problems', '/design/news-feed'];
const A11Y_PAGES = [
  '/',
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

    // The same four places at the bottom everywhere, and the module's own places at the top.
    await page.goto('/learn');
    const places = page.getByRole('navigation', { name: 'Main' });
    await expect(places).toBeVisible();
    for (const name of ['Today', 'Health', 'Prep', 'You']) {
      await expect(places.getByRole('link', { name })).toBeVisible();
    }
    await expect(places.getByRole('link', { name: 'Prep' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(
      page.getByRole('navigation', { name: 'Prep' }).getByRole('link', { name: 'Guides' }),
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
