import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/shared/language-switch';

/** Both languages are in the page; CSS shows the chosen one, so switching never reloads. */
export function CodePair({
  java,
  ask,
  children,
}: {
  java?: boolean;
  /** False to show the switch without asking which language you code in first. */
  ask?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="code-pair">
      <LanguageSwitch java={java} ask={ask} />
      <div className="code-pair-body">{children}</div>
    </div>
  );
}
