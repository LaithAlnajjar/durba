import type { ReactNode } from 'react';

/** A street sign. Use it for names of places (topics and parts), not for headings inside a guide. */
export function Sign({ arabic, children }: { arabic?: string; children: ReactNode }) {
  return (
    <span className="sign">
      <span>
        {children}
        {arabic && (
          <span lang="ar" dir="rtl">
            {arabic}
          </span>
        )}
      </span>
    </span>
  );
}
