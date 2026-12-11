import { type DesignKind, phases, totalMinutes } from '@lt/content';

/** The plan for a design interview: what to do, for how long, and what to have at the end. */
export function Outline({ kind }: { kind: DesignKind }) {
  const plan = phases[kind];
  let start = 0;
  return (
    <ol className="outline-plan" aria-label={`${totalMinutes(plan)} minutes, phase by phase`}>
      {plan.map(({ title, minutes, goal }) => {
        const from = start;
        start += minutes;
        return (
          <li key={title} style={{ '--minutes': minutes } as React.CSSProperties}>
            <span className="outline-time">
              {from}–{start} min
            </span>
            <span>
              <strong>{title}</strong>
              <span className="block">{goal}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
