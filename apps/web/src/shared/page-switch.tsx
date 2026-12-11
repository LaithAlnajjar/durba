import Link from 'next/link';

const SWITCHES = {
  guides: {
    label: 'Guide tracks',
    pages: [
      { href: '/learn', name: 'Algorithms' },
      { href: '/design', name: 'System design' },
    ],
  },
  problems: {
    label: 'Ways to pick a problem',
    pages: [
      { href: '/problems', name: 'Lists' },
      { href: '/companies', name: 'Companies' },
      { href: '/problems/random', name: 'Random order' },
    ],
  },
} as const;

/** Links between pages that share one place in the main navigation. */
export function PageSwitch<S extends keyof typeof SWITCHES>({
  of,
  here,
}: {
  of: S;
  here: (typeof SWITCHES)[S]['pages'][number]['href'];
}) {
  const { label, pages } = SWITCHES[of];
  return (
    <nav aria-label={label} className="page-switch">
      {pages.map(({ href, name }) => (
        <Link key={href} href={href} aria-current={href === here ? 'page' : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}
