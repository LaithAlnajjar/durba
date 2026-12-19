import type { ReactNode } from 'react';
import { Logo } from './logo';
import { MainNav } from './main-nav';
import { ModuleNav } from './module-nav';
import { ThemeToggle } from './theme-toggle';

/**
 * The bar at the top of every page: Durba's four places (at the bottom on phones), and under them the
 * places of the module you're in. Search comes from a feature, so the page passes it in.
 */
export function SiteHeader({ search }: { search?: ReactNode }) {
  return (
    <header className="site-header">
      <div className="site-bar">
        <Logo />
        <MainNav />
        <div className="site-actions">
          {search}
          <span className="site-wide">
            <ThemeToggle />
          </span>
        </div>
      </div>
      <ModuleNav />
    </header>
  );
}
