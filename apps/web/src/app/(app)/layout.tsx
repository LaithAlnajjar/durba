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
      <header className="sticky top-0 z-20 bg-sky">
        <div className="mx-auto flex h-14 max-w-[85rem] items-center gap-5 px-5 sm:gap-7 sm:px-12">
          <Link href="/" className="font-display text-3xl font-bold text-heading">
            Durba
          </Link>
          <nav aria-label="Main">
            <Link
              href="/learn"
              className="font-display text-xl font-semibold text-ink hover:text-heading"
            >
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
