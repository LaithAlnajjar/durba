import { companySlug, type Report, roundNames } from '@lt/content/evidence';
import Link from 'next/link';
import { monthYear } from '@/shared/dates';

export const timesAsked = (times: number, last: string) =>
  `Asked ${times === 1 ? 'once, in' : `${times} times, last in`} ${monthYear(last)}`;

/** Who wrote that they were asked a problem, and what was different about it. */
export function ReportList({
  slug,
  reports,
  withCompany = false,
}: {
  slug: string;
  reports: Report[];
  withCompany?: boolean;
}) {
  return (
    <ul>
      {reports.map((r) => {
        const asked = r.asked.find((a) => a.slug === slug);
        return (
          <li key={r.url}>
            {withCompany && (
              <>
                <Link href={`/companies/${companySlug(r.company)}`}>{r.company}</Link>,{' '}
              </>
            )}
            <a href={r.url} target="_blank" rel="noreferrer">
              {monthYear(r.date)}
            </a>
            . {r.role}.{asked?.round && ` Asked in: ${roundNames[asked.round].toLowerCase()}.`}
            {asked?.variant && ` ${asked.variant}.`}
            {!r.reviewed && <span className="text-muted"> Not reviewed yet.</span>}
          </li>
        );
      })}
    </ul>
  );
}
