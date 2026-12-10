import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { SearchDialog } from '@/features/search/search-dialog';
import { ThemeToggle } from '@/shared/theme-toggle';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-page">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:gap-5 sm:px-5">
          <Link href="/" className="whitespace-nowrap font-serif text-lg font-semibold">
            Life tracker
          </Link>
          <nav aria-label="Main">
            <Link href="/learn" className="text-sm text-muted hover:text-ink">
              Guides
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <SearchDialog />
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
