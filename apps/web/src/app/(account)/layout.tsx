import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { BarsUnlessBusy } from '@/shared/health/bars-unless-busy';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

/** Your account and setting up: Durba's, not a room's, so the bar has only the mark and the actions. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <BarsUnlessBusy>
        <SiteHeader room={null} signOut={<LogoutButton />} />
      </BarsUnlessBusy>
      {/* Still in Night gym's styles until You gets a look of its own. */}
      <div className="health">{children}</div>
      <KeepOffline />
    </>
  );
}
