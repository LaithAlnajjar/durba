import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { BarsUnlessBusy } from '@/shared/health/bars-unless-busy';
import { SetUpFirst } from '@/shared/health/set-up-first';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

/** Health's room: Night gym, with Health's own bar. The first visit sets it up. */
export default function HealthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <BarsUnlessBusy>
        <SiteHeader room="health" signOut={<LogoutButton />} />
      </BarsUnlessBusy>
      <div className="health">
        <SetUpFirst>{children}</SetUpFirst>
      </div>
      <KeepOffline />
    </>
  );
}
