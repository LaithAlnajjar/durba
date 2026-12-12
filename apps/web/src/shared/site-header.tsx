import type { ReactNode } from 'react';
import { Logo } from './logo';
import { MainNav } from './main-nav';
import { PhoneMenu } from './phone-menu';
import { SignInLink } from './sign-in-link';
import { ThemeToggle } from './theme-toggle';

/**
 * The bar at the top of every page. Search and signing out come from features, so the page passes
 * them in.
 */
export function SiteHeader({ search, signOut }: { search: ReactNode; signOut: ReactNode }) {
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
          <span className="site-wide visitor:hidden">{signOut}</span>
          <SignInLink className="site-sign-in hidden visitor:inline-flex">Sign in</SignInLink>
          <PhoneMenu signOut={signOut} />
        </div>
      </div>
    </header>
  );
}
