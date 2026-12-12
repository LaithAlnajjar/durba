'use client';

import { type ReactNode, useState } from 'react';
import { HintLanterns } from './town-bits';

/** One hint at a time, so you only take as much help as you need. */
export function Hints({ complexity, hints }: { complexity?: ReactNode; hints: ReactNode[] }) {
  const steps: { title: string; body: ReactNode }[] = [
    ...(complexity ? [{ title: 'Cost to aim for', body: complexity }] : []),
    ...hints.map((body, i) => ({ title: `Hint ${i + 1}`, body })),
  ];
  const [shown, setShown] = useState(0);

  return (
    <div className="hints">
      {steps.slice(0, shown).map(({ title, body }) => (
        <section key={title} className="callout">
          <h3 className="callout-label">{title}</h3>
          {body}
        </section>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        {shown < steps.length && (
          <button type="button" className="quiet-button" onClick={() => setShown(shown + 1)}>
            Show {steps[shown]?.title.replace(/^./, (c) => c.toLowerCase())}
            {shown === 0 ? '' : ` of ${hints.length}`}
          </button>
        )}
        {steps.length > 1 && <HintLanterns shown={shown} total={steps.length} />}
      </div>
    </div>
  );
}
