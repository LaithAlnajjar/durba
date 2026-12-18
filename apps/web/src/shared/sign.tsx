import type { ReactNode } from 'react';

/** Prefix a topic's Arabic name with "درب" ("street") for bilingual street signs. */
export const streetArabic = (arabic?: string) => (arabic ? `درب ${arabic}` : undefined);

/** A street sign. Use it for names of places (topics and parts), not for headings inside a guide. */
export function Sign({ arabic, children }: { arabic?: string; children: ReactNode }) {
  return (
    <span className="sign">
      <span>
        <span>{children}</span>
        {arabic && (
          <span lang="ar" dir="rtl">
            {arabic}
          </span>
        )}
      </span>
    </span>
  );
}
