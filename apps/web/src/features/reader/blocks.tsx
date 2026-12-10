import type { ComponentProps, ReactNode } from 'react';

const CALLOUTS = {
  invariant: 'Key invariant',
  interview: 'In the interview',
  trap: 'Common trap',
  language: 'Python and TypeScript differ',
  insight: 'Going deeper',
} as const;

export function Callout({ kind, children }: { kind: keyof typeof CALLOUTS; children: ReactNode }) {
  const label = CALLOUTS[kind];
  if (!label) throw new Error(`Unknown callout kind: ${kind}`);
  return (
    <aside className="callout">
      <p className="callout-label" style={{ color: `var(--tone-${kind})` }}>
        {label}
      </p>
      {children}
    </aside>
  );
}

export function Takeaways({ children }: { children: ReactNode }) {
  return (
    <section className="takeaways" aria-label="Key takeaways">
      {children}
    </section>
  );
}

export function SelfTest({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="self-test">
      <summary>
        {question}
        <span className="answer-toggle" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** Wide tables scroll on their own instead of stretching the page. */
export function Table(props: ComponentProps<'table'>) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  );
}
