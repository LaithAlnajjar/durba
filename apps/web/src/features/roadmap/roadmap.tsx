'use client';

import type { Topic } from '@lt/content';
import { listNames, type RoadList } from '@lt/content/lists';
import Link from 'next/link';
import { type CSSProperties, useEffect, useState } from 'react';
import { usePreference } from '@/shared/preferences';
import { ListSelect } from '@/shared/problems/list-select';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { COLUMNS, places, ROWS } from './places';
import { nextStep, type Standing, standingOf } from './roadmap-rules';
import { TopicPanel } from './topic-panel';

const NEXT = { chapter: 'Read next:', problem: 'Solve next:', review: 'Time to solve again:' };

export type RoadTopic = Omit<Topic, 'arabic'> & { part: string };

/** Every topic, what it builds on, how far along you are and what to do next. */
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
  const solved = listed.filter((p) => tried.get(p.slug)?.status === 'solved').length;
  const next = state === 'loading' ? undefined : nextStep([...standings.values()], read, tried);
  const here = topics.find((t) => t.slug === next?.topic);
  const opened = topics.find((t) => t.slug === open);
  const onMap = topics.filter((t) => places[t.slug]);

  return (
    <>
      <header className="road-head">
        <div>
          <h1>Roadmap</h1>
          <p className="road-next" aria-live="polite">
            {here && next && (
              <>
                {state === 'visitor' ? 'Start at' : 'You are at'}{' '}
                <a href={`#${here.slug}`}>{here.title}</a>. {NEXT[next.kind]}{' '}
                <strong>{next.title}</strong>.
              </>
            )}
            {state === 'ready' && !next && 'Everything on this map is done.'}
            {state === 'offline' && ' Your progress can’t be loaded right now.'}
          </p>
          {next && (
            <Link href={next.href} className="main-button">
              {read.size + tried.size > 0 ? 'Continue' : 'Start here'}
            </Link>
          )}
        </div>
        <div className="road-list">
          <p className="visitor:hidden">
            <strong>{solved}</strong> of {listed.length} problems solved
          </p>
          <ListSelect<RoadList>
            value={list}
            onChange={setList}
            sizes={(id) => problems.filter((p) => p.lists.includes(id)).length}
          />
        </div>
      </header>

      <div className="road-map" style={{ '--columns': COLUMNS, '--rows': ROWS } as CSSProperties}>
        <Lanes topics={onMap} standings={standings} />
        <ol>
          {onMap.map((t) => (
            <Place key={t.slug} topic={t} standing={standings.get(t.slug)} here={t === here} />
          ))}
        </ol>
      </div>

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

/** The lanes between topics. A lane is lit once the topic it comes from is done. */
function Lanes({
  topics,
  standings,
}: {
  topics: RoadTopic[];
  standings: ReadonlyMap<string, Standing>;
}) {
  return (
    <svg viewBox={`0 0 ${COLUMNS} ${ROWS}`} preserveAspectRatio="none" aria-hidden="true">
      {topics.flatMap((topic) =>
        topic.needs.map((need) => {
          const [from, to] = [places[need], places[topic.slug]];
          if (!from || !to) return null;
          const [x1, y1, x2, y2] = [from[0], from[1] + 0.5, to[0], to[1] + 0.5];
          const bend = (y2 - y1) * 0.55;
          return (
            <path
              key={`${need}-${topic.slug}`}
              d={`M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}`}
              data-lit={standings.get(need)?.state === 'done' || undefined}
            />
          );
        }),
      )}
    </svg>
  );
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
  const { chapters, problems, solved, due, state } = standing;
  const readCount = chapters.filter((c) => c.read).length;
  return (
    <li
      style={{ '--x': x, '--y': y } as CSSProperties}
      data-state={state}
      data-here={here || undefined}
      data-part={topic.part}
    >
      <a href={`#${topic.slug}`}>
        {here && (
          <span className="road-here">
            <span className="visitor:hidden">You are here</span>
            <span className="hidden visitor:inline">Start here</span>
          </span>
        )}
        <span className="road-name">{topic.short ?? topic.title}</span>
        <span className="road-marks">
          {chapters.length > 0 && (
            <span
              className="chapter-lights visitor:invisible"
              role="img"
              aria-label={`${readCount} of ${chapters.length} chapters read`}
            >
              {chapters.map((c) => (
                <span key={c.chapter.slug} data-lit={c.read || undefined} />
              ))}
            </span>
          )}
          {problems.length > 0 && (
            <>
              <span className="visitor:hidden">
                <span aria-hidden>
                  {solved}/{problems.length}
                </span>
                <span className="sr-only">
                  , {solved} of {problems.length} problems solved
                </span>
              </span>
              <span className="hidden visitor:inline">{problems.length} to solve</span>
            </>
          )}
          {due.length > 0 && <span className="road-due">{due.length} due</span>}
          {state === 'empty' && <span>Coming later</span>}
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
