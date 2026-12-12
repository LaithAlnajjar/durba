'use client';

import type { Topic } from '@lt/content';
import { listNames, type RoadList } from '@lt/content/lists';
import Link from 'next/link';
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react';
import { usePreference } from '@/shared/preferences';
import { ListSelect } from '@/shared/problems/list-select';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { COLUMNS, places, ROWS } from './places';
import { nextStep, type Standing, standingOf } from './roadmap-rules';
import { TopicPanel } from './topic-panel';

const NEXT = { chapter: 'Read next', problem: 'Solve next', review: 'Solve again' };

export type RoadTopic = Omit<Topic, 'arabic'> & { part: string };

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
            {state === 'offline'
              ? 'Your progress can’t be loaded right now.'
              : `${done} of ${topics.length} topics done`}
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

interface Lanes {
  width: number;
  height: number;
  paths: { from: string; to: string; d: string }[];
}

/**
 * Lanes are drawn from where the places really are on screen, so they meet each window exactly
 * whatever the width and however the names wrap. A lane leaves from under the name and arrives at
 * the top of the window; between neighbours on one row it runs from side to side.
 */
function useLanes(map: RefObject<HTMLDivElement | null>, topics: RoadTopic[]): Lanes | null {
  const [lanes, setLanes] = useState<Lanes | null>(null);
  const links = topics.flatMap((t) => t.needs.map((need) => `${need}>${t.slug}`)).join(' ');
  useEffect(() => {
    const box = map.current;
    if (!box) return;
    const measure = () => {
      if (getComputedStyle(box).getPropertyValue('--laned').trim() !== '1') {
        setLanes(null);
        return;
      }
      const origin = box.getBoundingClientRect();
      const at = (slug: string) => {
        const place = box.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
        const window = place?.querySelector<HTMLElement>('.road-window');
        if (!place || !window) return undefined;
        const w = window.getBoundingClientRect();
        const p = place.querySelector('a')?.getBoundingClientRect() ?? w;
        const x = w.left + w.width / 2 - origin.left;
        return {
          x,
          top: w.top - origin.top,
          bottom: p.bottom - origin.top,
          middle: w.top + w.height / 2 - origin.top,
          left: w.left - origin.left,
          right: w.right - origin.left,
        };
      };
      const r = (n: number) => Math.round(n * 10) / 10;
      const paths = links.split(' ').flatMap((link) => {
        const [need = '', slug = ''] = link.split('>');
        const [a, b] = [at(need), at(slug)];
        if (!a || !b) return [];
        let d: string;
        if (places[need]?.[1] === places[slug]?.[1]) {
          const [x1, x2] = a.x < b.x ? [a.right + 6, b.left - 6] : [a.left - 6, b.right + 6];
          const mid = (x1 + x2) / 2;
          d = `M${r(x1)} ${r(a.middle)}C${r(mid)} ${r(a.middle)} ${r(mid)} ${r(b.middle)} ${r(x2)} ${r(b.middle)}`;
        } else {
          const [y1, y2] = [a.bottom + 4, b.top - 8];
          const bend = (y2 - y1) * 0.5;
          d = `M${r(a.x)} ${r(y1)}C${r(a.x)} ${r(y1 + bend)} ${r(b.x)} ${r(y2 - bend)} ${r(b.x)} ${r(y2)}`;
        }
        return [{ from: need, to: slug, d }];
      });
      setLanes({ width: r(origin.width), height: r(origin.height), paths });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [map, links]);
  return lanes;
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
