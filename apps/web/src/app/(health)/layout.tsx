import type { ReactNode } from 'react';
import { LogoutButton } from '@/features/auth/logout-button';
import { BarsUnlessBusy } from '@/shared/health/bars-unless-busy';
import { SetUpFirst } from '@/shared/health/set-up-first';
import { SampleBand, SignUpPrompt } from '@/shared/health/sign-up';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

/**
 * Health's room: Night gym, with Health's own bar. The first visit sets it up. Visitors see a sample
 * week, and are asked to make an account when they try to log something.
 */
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
        <SampleBand />
        <SetUpFirst>{children}</SetUpFirst>
        <SignUpPrompt />
      </div>
      <KeepOffline />
    </>
  );
}
