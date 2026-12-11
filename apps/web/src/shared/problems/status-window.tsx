import type { AttemptResult } from '@lt/shared';
import { resultNames } from './results';

/** Dark until tried, half lit when you needed help, fully lit once solved. */
export function StatusWindow({ status }: { status: AttemptResult | null }) {
  const label = status ? resultNames[status] : 'Not tried yet';
  return (
    <svg
      viewBox="0 0 26 36"
      className="status-window visitor:hidden"
      data-status={status}
      role="img"
    >
      <title>{label}</title>
      <path d="M0 36V13a13 13 0 0 1 26 0v23z" />
      <path d="M0 18h26v18H0z" />
    </svg>
  );
}
