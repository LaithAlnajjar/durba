import '@fontsource-variable/rubik';
import type { ReactNode } from 'react';
import { KeepOffline } from '@/shared/keep-offline';

/** Health has its own look, so it doesn't share the header of the guides. */
export default function HealthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="health">
      {children}
      <KeepOffline />
    </div>
  );
}
