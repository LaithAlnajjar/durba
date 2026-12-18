import type { Step } from '@lt/viz';

export function DryRun({ steps }: { steps: Step[] }) {
  const rows = steps.flatMap((step) => (step.row ? [step.row] : []));
  const columns = Object.keys(rows[0] ?? {});
  if (columns.length === 0) return null;
  return (
    <details className="dry-run">
      <summary>The same run as a table</summary>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable table region needs keyboard access */}
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: rows never move
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c}>{row[c]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
