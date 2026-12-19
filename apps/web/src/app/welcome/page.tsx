import type { Metadata } from 'next';
import { LogoutButton } from '@/features/auth/logout-button';
import { Landing } from '@/features/landing/landing';
import { SearchDialog } from '@/features/search/search-dialog';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

export const metadata: Metadata = {
  title: { absolute: 'Durba: the patterns behind coding interviews' },
  description:
    'Learn the patterns behind coding interviews from zero: short guides, walkthroughs you can step through, and reviews that help you keep them.',
};

/** The home page for visitors. `proxy.ts` shows it at `/` when nobody is signed in. */
export default function WelcomePage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <KeepOffline />
      <SiteHeader room={null} search={<SearchDialog />} signOut={<LogoutButton />} />
      <Landing />
    </>
  );
}
