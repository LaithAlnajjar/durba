import type { ReactNode } from 'react';
import { SearchDialog } from '@/features/search/search-dialog';
import { BarsUnlessBusy } from '@/shared/health/bars-unless-busy';
import { KeepOffline } from '@/shared/keep-offline';
import { SiteHeader } from '@/shared/site-header';

/** Today, You and Health: Night gym's room, under the same bar as everything else. */
export default function HealthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <BarsUnlessBusy>
        <SiteHeader search={<SearchDialog />} />
      </BarsUnlessBusy>
      <div className="health">{children}</div>
      <KeepOffline />
    </>
  );
}
