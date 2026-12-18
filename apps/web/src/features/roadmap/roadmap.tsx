'use client';

import type { Topic } from '@lt/content';
import { listNames, type RoadList } from '@lt/content/lists';
import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { usePreference } from '@/shared/preferences';
import { ListSelect } from '@/shared/problems/list-select';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { CANT_LOAD } from '@/shared/progress/messages';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { COLUMNS, places, ROWS } from './places';
import { nextStep, type Standing, standingOf } from './roadmap-rules';
import { TopicPanel } from './topic-panel';
import { useLanes } from './use-lanes';

const NEXT = { chapter: 'Read next', problem: 'Solve next', review: 'Solve again' };

export type RoadTopic = Topic & { part: string };

/**
 * Every topic as one window on a map, joined by lanes to what it builds on. A window fills with
 * light as you read and solve. The numbers wait in the panel that opens on a topic.
 */
export function Roadmap({
  topics,
  chapters,
  problems,
}: {
  topics: RoadTopic[];
  chapters: WrittenChapter[];
  problems: PlacedProblem[];
}) {
  const { state, chapters: read, problems: tried } = useProgress();
  const [list, setList] = usePreference('list');
  const [open, close] = useOpenTopic();
  const listed = problems.filter((p) => p.lists.includes(list));
  const today = dayOf(new Date());
  const standings = new Map(
    topics.map((t) => [t.slug, standingOf(t.slug, chapters, listed, read, tried, today)]),
  );
  const next = state === 'loading' ? undefined : nextStep([...standings.values()], read, tried);
  const here = topics.find((t) => t.slug === next?.topic);
  const opened = topics.find((t) => t.slug === open);
  const onMap = topics.filter((t) => places[t.slug]);
  const done = [...standings.values()].filter((s) => s.state === 'done').length;

  return (
    <>
      <header className="road-head">
        <div>
          <h1>Roadmap</h1>
          <p className="visitor:hidden" aria-live="polite">
            {state === 'offline' ? CANT_LOAD : `${done} of ${topics.length} topics done`}
          </p>
        </div>
        {here && next && (
          <Link href={next.href} className="road-next">
            <span>
              <small>
                <span className="visitor:hidden">
                  {here.short ?? here.title} · {NEXT[next.kind]}
                </span>
                <span className="hidden visitor:inline">Start with {here.short ?? here.title}</span>
              </small>
              <strong>{next.title}</strong>
            </span>
            <span className="main-button">
              {read.size + tried.size > 0 ? 'Continue' : 'Start here'}
            </span>
          </Link>
        )}
        {state === 'ready' && !next && <p className="road-next">Everything on this map is done.</p>}
        <div className="road-list">
          <ListSelect<RoadList>
            value={list}
            onChange={setList}
            sizes={(id) => problems.filter((p) => p.lists.includes(id)).length}
          />
        </div>
      </header>

      <RoadMap topics={onMap} standings={standings} here={here} />

      <section className="road-extra">
        <h2>Extra, for the hardest problems</h2>
        <ol>
          {topics
            .filter((t) => !places[t.slug])
            .map((t) => (
              <Place key={t.slug} topic={t} standing={standings.get(t.slug)} here={t === here} />
            ))}
        </ol>
      </section>

      {opened && (
        <TopicPanel
          key={opened.slug}
          topic={opened}
          needs={topics.filter((t) => opened.needs.includes(t.slug))}
          leadsTo={topics.filter((t) => t.needs.includes(opened.slug))}
          standing={standings.get(opened.slug)}
          list={listNames[list]}
          onClose={close}
        />
      )}
    </>
  );
}

type Standings = ReadonlyMap<string, Standing>;

function RoadMap({
  topics,
  standings,
  here,
}: {
  topics: RoadTopic[];
  standings: Standings;
  here: RoadTopic | undefined;
}) {
  const map = useRef<HTMLDivElement>(null);
  const lanes = useLanes(map, topics);
  return (
    <div
      ref={map}
      className="road-map"
      style={{ '--columns': COLUMNS, '--rows': ROWS } as CSSProperties}
    >
      {lanes && (
        <svg
          viewBox={`0 0 ${lanes.width} ${lanes.height}`}
          width={lanes.width}
          height={lanes.height}
          aria-hidden="true"
        >
          {lanes.paths.map(({ from, to, d }) => (
            <path
              key={`${from}-${to}`}
              d={d}
              data-lit={standings.get(from)?.state === 'done' || undefined}
            />
          ))}
        </svg>
      )}
      <ol>
        {topics.map((t) => (
          <Place key={t.slug} topic={t} standing={standings.get(t.slug)} here={t === here} />
        ))}
      </ol>
    </div>
  );
}

/** How far along a topic is, from 0 to 1: chapters and problems count the same. */
function shareOf({ chapters, problems, solved }: Standing): number {
  const total = chapters.length + problems.length;
  return total === 0 ? 0 : (chapters.filter((c) => c.read).length + solved) / total;
}

function summary({ chapters, problems, solved, due, state }: Standing): string {
  const read = chapters.filter((c) => c.read).length;
  const parts = [];
  if (chapters.length) parts.push(`${read} of ${chapters.length} chapters read`);
  if (problems.length) parts.push(`${solved} of ${problems.length} problems solved`);
  if (due.length) parts.push(`${due.length} due`);
  return state === 'empty' ? 'Coming later' : parts.join(', ');
}

function Place({
  topic,
  standing,
  here,
}: {
  topic: RoadTopic;
  standing: Standing | undefined;
  here: boolean;
}) {
  if (!standing) return null;
  const [x = 0, y = 0] = places[topic.slug] ?? [];
  const share = shareOf(standing);
  return (
    <li
      data-slug={topic.slug}
      style={{ '--x': x, '--y': y, '--lit': `${Math.round(share * 100)}%` } as CSSProperties}
      data-state={standing.state}
      data-here={here || undefined}
    >
      <a href={`#${topic.slug}`} title={summary(standing)}>
        <span className="road-window" aria-hidden>
          {standing.due.length > 0 && <span className="road-due">{standing.due.length}</span>}
        </span>
        <span className="road-name">{topic.short ?? topic.title}</span>
        {here && (
          <span className="road-here">
            <span className="visitor:hidden">You are here</span>
            <span className="hidden visitor:inline">Start here</span>
          </span>
        )}
        <span className="sr-only">
          , <span className="visitor:hidden">{summary(standing)}</span>
        </span>
      </a>
    </li>
  );
}

/** The open topic lives in the address, so Back from a problem returns to it. */
function useOpenTopic(): [string | null, () => void] {
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setOpen(location.hash.slice(1) || null);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const close = () => {
    history.replaceState(history.state, '', location.pathname);
    setOpen(null);
  };
  return [open, close];
}
