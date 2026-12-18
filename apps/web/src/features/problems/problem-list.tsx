'use client';

import { companySlug } from '@lt/content/evidence';
import type { ProblemProgress } from '@lt/shared';
import { Play, Search, SquareArrowOutUpRight, Star } from 'lucide-react';
import Link from 'next/link';
import { type KeyboardEvent, useEffect, useState } from 'react';
import { leetcodeUrl, youtubeUrl } from '@/shared/problems/links';
import { ListSelect } from '@/shared/problems/list-select';
import { ownLists, withOwnLists } from '@/shared/problems/own-lists';
import { resultNames } from '@/shared/problems/results';
import { SolvedCount } from '@/shared/problems/solved-count';
import { StatusWindow } from '@/shared/problems/status-window';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { Sign, streetArabic } from '@/shared/sign';
import { FillWindow, WithPlant } from '@/shared/town-widgets';
import { type Filters, filterProblems, type ListedProblem, noFilters } from './filter';

const DIFFICULTIES: Filters['difficulty'][] = ['any', 'Easy', 'Medium', 'Hard'];

const STATUSES: [Filters['status'], string][] = [
  ['any', 'Any progress'],
  ['untried', 'Not tried yet'],
  ['attempted', resultNames.attempted],
  ['helped', resultNames.helped],
  ['solved', resultNames.solved],
  ['due', 'Due for review'],
  ['starred', 'Starred'],
];

export function ProblemList({
  problems: all,
  topicArabic,
}: {
  problems: ListedProblem[];
  topicArabic: Record<string, string>;
}) {
  const companies = [...new Set(all.flatMap((p) => p.askedAt))].sort();
  const [filters, setFilters] = useFilters();
  const { problems: progress } = useProgress();
  const problems = withOwnLists(all, progress);
  const shown = filterProblems(problems, filters, progress, dayOf(new Date()));
  const solved = (list: ListedProblem[]) =>
    list.filter((p) => progress.get(p.slug)?.status === 'solved').length;
  const groups = [...Map.groupBy(shown, (p) => p.topic)];
  const change = (part: Partial<Filters>) => setFilters({ ...filters, ...part });

  return (
    <>
      <div className="problem-filters">
        <ListSelect
          value={filters.list}
          onChange={(list) => change({ list, search: '' })}
          sizes={(list) => problems.filter((p) => list === 'all' || p.lists.includes(list)).length}
          own={ownLists(progress)}
          extra={[
            ['coreSkills', 'Core Skills'],
            ['all', 'Everything'],
          ]}
        />
        <label className="problem-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Search problems</span>
          <input
            type="search"
            placeholder="Name or number, in every list"
            value={filters.search}
            onChange={(event) => change({ search: event.target.value })}
          />
        </label>
        <label>
          <span className="sr-only">Difficulty</span>
          <select
            value={filters.difficulty}
            onChange={(event) =>
              change({ difficulty: event.target.value as Filters['difficulty'] })
            }
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d === 'any' ? 'Any difficulty' : d}
              </option>
            ))}
          </select>
        </label>
        <label className="visitor:hidden">
          <span className="sr-only">Progress</span>
          <select
            value={filters.status}
            onChange={(event) => change({ status: event.target.value as Filters['status'] })}
          >
            {STATUSES.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Company</span>
          <select
            value={filters.company}
            // Asked problems are spread over every list, so start with all of them.
            onChange={({ target: { value: company } }) =>
              change(company === 'any' ? { company } : { company, list: 'all' })
            }
          >
            <option value="any">Any company</option>
            {companies.map((name) => (
              <option key={name} value={name}>
                Asked at {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-4 text-muted" aria-live="polite">
        <SolvedCount solved={solved(shown)} total={shown.length} />.
        <span className="hidden sm:inline"> Press j and k to move, Enter to open.</span>
      </p>
      {shown.length === 0 && (
        <div className="mt-8">
          <WithPlant>
            <p className="text-lg">
              No problem matches all of this.{' '}
              <button
                type="button"
                className="text-accent underline underline-offset-4"
                onClick={() => setFilters(noFilters)}
              >
                Clear the filters
              </button>
            </p>
          </WithPlant>
        </div>
      )}
      {filters.company !== 'any' && (
        <p className="mt-2">
          <Link
            href={`/companies/${companySlug(filters.company)}`}
            className="text-accent underline underline-offset-4"
          >
            Prepare for {filters.company}
          </Link>
        </p>
      )}

      {groups.map(([topic, group]) => (
        <section key={topic} className="mt-12">
          <h2 className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-2xl">
            <Sign arabic={streetArabic(topicArabic[topic])}>{topic}</Sign>
            <span className="flex items-center gap-2.5 whitespace-nowrap text-lg text-muted">
              <FillWindow share={solved(group) / group.length} />
              <SolvedCount solved={solved(group)} total={group.length} />
            </span>
          </h2>
          <ul className="divide-y divide-line">
            {group.map((p) => (
              <Row key={p.slug} problem={p} progress={progress.get(p.slug)} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Row({
  problem: p,
  progress,
}: {
  problem: ListedProblem;
  progress: ProblemProgress | undefined;
}) {
  return (
    <li className="problem-row">
      <StatusWindow status={progress?.status ?? null} />
      <Link href={`/problems/${p.slug}`} data-problem-link onKeyDown={moveWithKeys}>
        {p.title}
        {p.number && <span className="text-base font-normal text-muted"> {p.number}</span>}
        {p.askedAt.length > 0 && (
          <span className="practice-lesson">Asked at {shortList(p.askedAt)}</span>
        )}
      </Link>
      {progress?.starred && (
        <Star size={16} role="img" aria-label="Starred" fill="var(--read)" stroke="none" />
      )}
      {p.hasVisualizer && <span className="problem-badge">Walkthrough</span>}
      <span className="problem-difficulty" data-level={p.difficulty}>
        {p.difficulty}
      </span>
      <span className="flex">
        {p.video ? (
          <a
            href={youtubeUrl(p.video)}
            className="icon-button"
            title="NeetCode video on YouTube"
            aria-label={`${p.title}: NeetCode video on YouTube`}
            target="_blank"
            rel="noreferrer"
          >
            <Play size={16} aria-hidden />
          </a>
        ) : (
          <span className="w-10" />
        )}
        {p.leetcode ? (
          <a
            href={leetcodeUrl(p.slug)}
            className="icon-button"
            title="Open on LeetCode"
            aria-label={`${p.title} on LeetCode`}
            target="_blank"
            rel="noreferrer"
          >
            <SquareArrowOutUpRight size={16} aria-hidden />
          </a>
        ) : (
          <span className="w-10" />
        )}
      </span>
    </li>
  );
}

const shortList = ([first, second, ...rest]: string[]) =>
  [first, second, rest.length > 0 && `${rest.length} more`].filter(Boolean).join(', ');

/** Keeps the filters in the address, so Back from a problem returns to the same view. */
function useFilters(): [Filters, (next: Filters) => void] {
  const [filters, setFilters] = useState(noFilters);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    setFilters({
      list: query.get('list') ?? noFilters.list,
      status: STATUSES.find(([id]) => id === query.get('status'))?.[0] ?? noFilters.status,
      difficulty: DIFFICULTIES.find((d) => d === query.get('difficulty')) ?? noFilters.difficulty,
      company: query.get('company') ?? noFilters.company,
      search: query.get('search') ?? '',
    });
  }, []);

  function change(next: Filters) {
    setFilters(next);
    const query = new URLSearchParams(
      Object.entries(next).filter(([key, value]) => value !== noFilters[key as keyof Filters]),
    );
    history.replaceState(null, '', query.size ? `?${query}` : location.pathname);
  }

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'j' && event.target === document.body) {
        document.querySelector<HTMLElement>('[data-problem-link]')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return [filters, change];
}

function moveWithKeys(event: KeyboardEvent) {
  if (event.key !== 'j' && event.key !== 'k') return;
  const links = [...document.querySelectorAll<HTMLElement>('[data-problem-link]')];
  const here = links.indexOf(event.currentTarget as HTMLElement);
  links[here + (event.key === 'j' ? 1 : -1)]?.focus();
}
