import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { SearchDialog } from '@/features/search/search-dialog';
import { KeepOffline } from '@/shared/keep-offline';
import { MainNav } from '@/shared/main-nav';
import { SignInLink } from '@/shared/sign-in-link';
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
          <MainNav />
          <div className="ml-auto flex items-center gap-1">
            <SearchDialog />
            <ThemeToggle />
            <SignInLink className="hidden px-2 py-2 font-display text-xl font-semibold text-heading hover:text-accent visitor:block">
              Sign in
            </SignInLink>
            <span className="visitor:hidden">
              <LogoutButton />
            </span>
          </div>
        </div>
      </header>
      {children}
      <KeepOffline />
    </>
  );
}
