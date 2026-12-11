import type { Evidence } from '@lt/content';

const monthYear = (month: string) =>
  new Date(`${month}-15`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** Why a problem is in our own list. The lesson stays folded, because it gives part of it away. */
export function Reason({
  slug,
  teaches,
  evidence,
}: {
  slug: string;
  teaches?: string;
  evidence?: Evidence;
}) {
  if (!teaches && !evidence) return null;
  const companies = new Intl.ListFormat('en-GB').format(evidence?.companies ?? []);
  return (
    <details className="reveal">
      <summary>
        {evidence
          ? `Asked at ${companies}, last in ${monthYear(evidence.last)}`
          : 'On our list for what it teaches'}
      </summary>
      <div className="prose prose-small">
        {teaches && (
          <p>
            <strong>What it teaches:</strong> {teaches}.
          </p>
        )}
        {evidence && (
          <>
            <p>Candidates who wrote about it:</p>
            <ul>
              {evidence.reports.map((r) => {
                const variant = r.asked.find((a) => a.slug === slug)?.variant;
                return (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.company}, {monthYear(r.date)}
                    </a>
                    . {r.role}.{variant && ` ${variant}.`}
                    {!r.reviewed && <span className="text-muted"> Not reviewed yet.</span>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </details>
  );
}
