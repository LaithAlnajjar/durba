import Link from 'next/link';

const TRACKS = [
  { href: '/learn', name: 'Algorithms' },
  { href: '/design', name: 'System design' },
];

/** Guides come in two tracks, each with its own page. */
export function TrackSwitch({ here }: { here: '/learn' | '/design' }) {
  return (
    <nav aria-label="Guide tracks" className="track-switch">
      {TRACKS.map(({ href, name }) => (
        <Link key={href} href={href} aria-current={href === here ? 'page' : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}
