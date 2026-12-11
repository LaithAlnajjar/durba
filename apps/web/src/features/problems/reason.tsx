import type { AskedProblem } from '@lt/content';
import { monthYear } from '@/shared/dates';
import { ReportList } from '@/shared/problems/report-list';

/** Who asked a problem and what it teaches. Folded, because the lesson gives part of it away. */
export function Reason({
  slug,
  teaches,
  asked,
}: {
  slug: string;
  teaches?: string;
  asked?: AskedProblem;
}) {
  if (!teaches && !asked) return null;
  const companies = new Intl.ListFormat('en-GB').format(asked?.companies ?? []);
  return (
    <section className="mt-8" aria-label="Why this problem">
      <details className="reveal">
        <summary>
          {asked
            ? `Asked at ${companies}, last in ${monthYear(asked.last)}`
            : 'On our list for what it teaches'}
        </summary>
        <div className="prose prose-small">
          {teaches && (
            <p>
              <strong>What it teaches:</strong> {teaches}.
            </p>
          )}
          {asked && (
            <>
              <p>Candidates who wrote about it:</p>
              <ReportList slug={slug} reports={asked.reports} withCompany />
            </>
          )}
        </div>
      </details>
    </section>
  );
}
