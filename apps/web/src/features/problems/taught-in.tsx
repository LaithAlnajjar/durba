import Link from 'next/link';

/** The chapters that teach a problem. */
export function TaughtIn({ guides }: { guides: { href: string; title: string }[] }) {
  if (guides.length === 0) return null;
  return (
    <p>
      <span className="text-muted">Taught in </span>
      {guides.map(({ href, title }, i) => (
        <span key={href}>
          {i > 0 && ', '}
          <Link href={href} className="text-accent underline underline-offset-4">
            {title}
          </Link>
        </span>
      ))}
    </p>
  );
}
