import Link from 'next/link';

/** Durba's mark: an arched window, lit halfway up. Its frame takes the text colour around it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 38" aria-hidden="true" className={className}>
      <path d="M3 36V15a12 12 0 0 1 24 0v21z" fill="#0c1f24" />
      <path d="M3 36V23h24v13z" fill="var(--lamp)" />
      <path d="M3 36V15a12 12 0 0 1 24 0v21z" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <path d="M15 3.5V36M3 23h24" stroke="currentColor" strokeWidth="2.2" />
      <path d="M0 36.5h30" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  );
}

/** The mark and the name, linking home. */
export function Logo() {
  return (
    <Link href="/" className="logo">
      <LogoMark />
      Durba
    </Link>
  );
}
