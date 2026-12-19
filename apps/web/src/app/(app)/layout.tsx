import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { SearchDialog } from '@/features/search/search-dialog';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

/** Prep's room: Darb's night street, with Prep's own bar. */
export default function PrepLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader room="prep" search={<SearchDialog />} signOut={<LogoutButton />} />
      {children}
      <KeepOffline />
    </>
  );
}
