import '@fontsource-variable/rubik';
import type { ReactNode } from 'react';
import { HealthBar } from '@/shared/health/health-bar';
import { KeepOffline } from '@/shared/keep-offline';

/** Health and Today have their own look, so they don't share the header of the guides. */
export default function HealthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="health">
      <HealthBar />
      {children}
      <KeepOffline />
    </div>
  );
}
