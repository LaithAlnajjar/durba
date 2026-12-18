'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useProgress } from '@/shared/progress/progress';
import { FillWindow, WithPlant } from '@/shared/town-widgets';

export interface ListedCompany {
  name: string;
  href: string;
  reports: number;
  /** Slugs of the problems it asked. */
  problems: string[];
  /** The month of its latest report, written out. Missing if it has none. */
  last?: string;
}

export function CompanyList({ companies }: { companies: ListedCompany[] }) {
  const [search, setSearch] = useState('');
  const { problems: progress } = useProgress();
  const wanted = search.trim().toLowerCase();
  const shown = companies.filter((c) => c.name.toLowerCase().includes(wanted));
  return (
    <>
      <div className="problem-filters">
        <label className="problem-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Search companies</span>
          <input
            type="search"
            placeholder="Company name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <ul className="mt-6 divide-y divide-line">
        {shown.map(({ name, href, reports, problems, last }) => {
          const solved = problems.filter((slug) => progress.get(slug)?.status === 'solved').length;
          return (
            <li key={href}>
              <Link
                href={href}
                className="group grid items-baseline gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[minmax(0,12rem)_1fr_auto]"
              >
                <span className="flex items-center gap-3 font-display text-[1.375rem]/tight font-semibold text-heading group-hover:text-accent">
                  <FillWindow share={problems.length ? solved / problems.length : 0} />
                  {name}
                </span>
                <span className="text-muted">
                  {last
                    ? `${count(problems.length, 'problem')} in ${count(reports, 'report')}`
                    : 'Only how the interviews work'}
                  {solved > 0 && `, ${solved} solved`}
                </span>
                {last && <span className="text-sm text-muted">Last in {last}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="mt-6 text-lg">
        {shown.length === 0 && (
          <WithPlant>
            <p>We have nothing about “{search.trim()}” yet.</p>
          </WithPlant>
        )}
      </div>
    </>
  );
}

const count = (n: number, name: string) => `${n} ${name}${n === 1 ? '' : 's'}`;
