'use client';

import type { Part, Topic } from '@lt/content';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { lastVisited, litSections, type WrittenChapter } from '@/shared/progress/chapters';
import { dueProblems, dueQuestions, dueText, type QuestionRef } from '@/shared/progress/due';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { Sign } from '@/shared/sign';
import { type Door, doorsToKnockOn, litWindows, type TownProblem } from './town-rules';

type TownTopic = Pick<Topic, 'slug' | 'title' | 'short' | 'arabic' | 'outline'>;
export type TownPart = Pick<Part, 'title'> & { topics: TownTopic[] };

const COUNT = ['No doors', 'One door', 'Two doors', 'Three doors'];

/** Home: what to do now, then the whole curriculum as streets, lit as far as you've read. */
export function Town({
  parts,
  topics,
  chapters,
  problems,
  questions,
}: {
  parts: TownPart[];
  /** Every topic a door can lead to, also those that aren't in the town. */
  topics: TownTopic[];
  chapters: WrittenChapter[];
  problems: TownProblem[];
  questions: QuestionRef[];
}) {
  const { state, chapters: read, problems: tried, questions: answers } = useProgress();
  const today = dayOf(new Date());
  const due = dueText(
    dueQuestions(questions, answers, chapters, read, today).length,
    dueProblems([...tried.values()], tried, today).length,
  );
  const doors = state === 'loading' ? [] : doorsToKnockOn(chapters, problems, read, tried, due);
  const open = new Set(doors.map((d) => d.topic));
  const here = lastVisited(chapters, read) ?? (state === 'loading' ? undefined : chapters[0]);
  const street = topics.find((t) => t.slug === here?.topic);

  return (
    <main id="main">
      <div className="town">
        <section className="town-intro">
          <h1>
            {state === 'loading' ? (
              <>&nbsp;</>
            ) : (
              <>
                {COUNT[doors.length]} to knock on <span className="night-only">tonight</span>
                <span className="day-only">today</span>
              </>
            )}
          </h1>
          <ul>
            {doors.map((d) => (
              <li key={d.href}>
                <DoorLink door={d} topics={topics} />
              </li>
            ))}
          </ul>
          {doors[0] && (
            <Link href={doors[0].href} className="main-button">
              Start walking
            </Link>
          )}
          {state === 'offline' && (
            <p className="mt-4 text-muted">
              Your progress can’t be loaded, so the lights are out. Guides still work.
            </p>
          )}
        </section>
        {parts.map((part, i) => (
          <section key={part.title} aria-label={part.title} className={`town-part town-part-${i}`}>
            <div className="town-sign">
              <Sign>{part.title}</Sign>
              <span aria-hidden />
            </div>
            <ol>
              {part.topics.map((topic, n) => {
                const tall = (n * 2 + i) % 3 === 1;
                const windows = tall ? 6 : 3;
                const mine = chapters.filter((c) => c.topic === topic.slug);
                return (
                  <TopicHouse
                    key={topic.slug}
                    topic={topic}
                    look={n + i * 2}
                    windows={windows}
                    lit={litWindows(windows, topic.outline.length, mine, read)}
                    here={open.has(topic.slug)}
                  />
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      {street && here && (
        <LastStreet
          topic={street}
          chapters={chapters.filter((c) => c.topic === street.slug)}
          here={here}
        />
      )}
    </main>
  );
}

function DoorLink({ door, topics }: { door: Door; topics: TownTopic[] }) {
  return (
    <Link href={door.href} className="town-door">
      <svg aria-hidden="true" viewBox="0 0 34 46">
        <path d="M0 46V17a17 17 0 0 1 34 0v29z" fill="var(--here)" />
        <path
          d="M17 46V0M5 40V22h7v18zM22 40V22h7v18z"
          fill="none"
          stroke="var(--on-here)"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
      </svg>
      <span>
        <span className="town-door-title">{door.title}</span>
        <span className="text-muted">
          {door.topic && `${topics.find((t) => t.slug === door.topic)?.title}. `}
          {door.why}
        </span>
      </span>
    </Link>
  );
}

const DOORS = ['#7c9650', '#2f9184', '#b0573d', '#4f78b5', '#c28c3c'];

function TopicHouse({
  topic,
  look,
  windows,
  lit,
  here,
}: {
  topic: TownTopic;
  look: number;
  windows: number;
  lit: number;
  here: boolean;
}) {
  const top = (windows === 6 ? 30 : 58) + (look % 3) * 2;
  const wall = `var(--wall-${(look % 5) + 1})`;
  const state = lit === windows ? 'all lit' : lit > 0 ? `${lit} of ${windows} lit` : 'dark';
  return (
    <li data-lit={lit > 0 || undefined} data-here={here || undefined}>
      <Link href={`/learn/${topic.slug}`}>
        <svg aria-hidden="true" viewBox="0 0 100 142" preserveAspectRatio="none">
          {look % 4 === 1 && (
            <path
              d={`M62 ${top - 16}h22v12h-22zM65 ${top - 4}v5M81 ${top - 4}v5`}
              fill={wall}
              stroke={wall}
              strokeWidth="2"
            />
          )}
          {look % 4 === 3 && (
            <path
              d={`M26 ${top + 1}a24 20 0 0 1 48 0zM50 ${top - 20}v-8`}
              fill={wall}
              stroke={wall}
              strokeWidth="2.5"
            />
          )}
          <path d={`M0 ${top}h100v${142 - top}h-100z`} fill={wall} />
          <path d={`M0 ${top}h100v5h-100z`} fill="var(--wall-shade)" />
          {Array.from({ length: windows }, (_, n) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: windows never move
              key={n}
              d={`M${14 + (n % 3) * 27} ${n < 3 ? 98 : 69}v-12a8 8 0 0 1 16 0v12z`}
              fill={n < lit ? 'var(--read)' : 'var(--window-dark)'}
            />
          ))}
          <path
            d="M36 142v-23a14 14 0 0 1 28 0v23z"
            fill={here ? 'var(--here)' : DOORS[look % DOORS.length]}
          />
          <path d="M50 142v-36" stroke="rgb(0 0 0 / 0.28)" strokeWidth="1.5" />
        </svg>
        <span className="town-label">
          {topic.short ?? topic.title}
          <span className="sr-only">
            , {state}
            {here && ', knock today'}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** The topic you were last in, close up: one house per chapter, one window per section. */
function LastStreet({
  topic,
  chapters,
  here,
}: {
  topic: TownTopic;
  chapters: WrittenChapter[];
  here: WrittenChapter;
}) {
  const { chapters: read } = useProgress();
  const visited = read.size > 0;
  const planned = topic.outline.filter((title) => !chapters.some((c) => c.title === title));
  return (
    <section className="last-street">
      <header>
        <Link href={`/learn/${topic.slug}`} className="text-4xl">
          <Sign arabic={topic.arabic && `درب ${topic.arabic}`}>{topic.title}</Sign>
        </Link>
        <p>{visited ? 'The street you were last on.' : 'Where to begin.'}</p>
      </header>
      <ol>
        {chapters.map((c, i) => {
          const lit = litSections(c, read);
          const done = lit.length === c.sections.length;
          return (
            <li key={c.slug} data-here={c === here || undefined} style={wallOf(i)}>
              <Link href={c.href}>
                <span className="street-wall">
                  <span className="street-windows">
                    {c.sections.map((id) => (
                      <svg
                        key={id}
                        viewBox="0 0 26 36"
                        aria-hidden="true"
                        data-lit={lit.includes(id) || undefined}
                      >
                        <path d="M0 36V13a13 13 0 0 1 26 0v23z" fill="currentColor" />
                        <path d="M13 36V0M0 18h26" stroke="var(--wall)" strokeWidth="2.5" />
                      </svg>
                    ))}
                  </span>
                  <StreetDoor number={i + 1} colour={DOORS[(i + 2) % DOORS.length]} />
                </span>
                <span className="street-label">
                  <span>{c.title}</span>
                  <span>
                    {done
                      ? 'All lit.'
                      : lit.length > 0
                        ? `${lit.length} of ${c.sections.length} parts lit.`
                        : 'Not visited yet.'}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
        {planned.map((title, n) => (
          <li key={title} data-planned style={wallOf(chapters.length + n)}>
            <span className="street-wall" />
            <span className="street-label">
              <span>{title}</span>
              <span>Not written yet.</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const wallOf = (i: number) =>
  ({
    '--wall': `var(--wall-${((i + 2) % 5) + 1})`,
    '--height': `${[15.5, 13.5, 15, 13.25, 14.25][i % 5]}rem`,
  }) as CSSProperties;

function StreetDoor({ number, colour }: { number: number; colour: string | undefined }) {
  return (
    <svg className="street-door" viewBox="0 0 150 106" aria-hidden="true">
      <path d="M0 106V44a40 40 0 0 1 80 0v62z" fill="var(--wall-shade)" />
      <path className="leaf" d="M6 106V44a34 34 0 0 1 68 0v62z" fill={colour} />
      <path
        d="M40 106V10M14 97V52h17v45zM49 97V52h17v45z"
        fill="none"
        stroke="rgb(0 0 0 / 0.28)"
        strokeWidth="2"
      />
      <rect
        x="96"
        y="10"
        width="46"
        height="28"
        rx="2"
        fill="var(--sign)"
        stroke="var(--on-sign)"
        strokeWidth="2"
      />
      <text
        x="119"
        y="32"
        textAnchor="middle"
        fill="var(--on-sign)"
        fontFamily="var(--font-display)"
        fontSize="22"
        fontWeight="700"
      >
        {number}
      </text>
    </svg>
  );
}
