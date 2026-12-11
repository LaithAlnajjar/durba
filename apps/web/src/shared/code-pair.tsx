import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/shared/language-switch';

/** Both languages are in the page; CSS shows the chosen one, so switching never reloads. */
export function CodePair({ java, children }: { java?: boolean; children: ReactNode }) {
  return (
    <div className="code-pair">
      <LanguageSwitch java={java} />
      <div className="code-pair-body">{children}</div>
    </div>
  );
}
