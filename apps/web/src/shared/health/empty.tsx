import type { ReactNode } from 'react';

/**
 * A place with nothing in it yet: a drawing, what goes here, and at most one button that leads to the
 * first entry.
 */
export function Empty({
  art,
  title,
  children,
  action,
  className = '',
}: {
  art: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`health-empty ${className}`}>
      <div className="health-empty-art">{art}</div>
      <h2>{title}</h2>
      <p className="health-note">{children}</p>
      {action}
    </section>
  );
}
