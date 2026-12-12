'use client';

import type { Topic } from '@lt/content';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { dueProblems, dueQuestions, dueText, type QuestionRef } from '@/shared/progress/due';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { Sign } from '@/shared/sign';
import { SignInTo } from '@/shared/sign-in-link';
import { Door, FlowerBox, Plant, RoofProp, star, Vine } from '@/shared/town';
import {
  type HomeChapter,
  type HomeProblem,
  type NextChapter,
  nextChapter,
  problemToTry,
  shareRead,
} from './home-rules';

type HomeTopic = Pick<Topic, 'slug' | 'title' | 'short'>;

export interface Track {
  topics: HomeTopic[];
  /** Where to see all of it. */
  map: { href: string; name: string };
}

/** Home when signed in: what to read now, what is due, and how much of the house is lit. */
export function Home({
  tracks,
  chapters,
  problems,
  questions,
}: {
  /** The first one is shown until you've started. */
  tracks: Track[];
  chapters: HomeChapter[];
  problems: HomeProblem[];
  questions: QuestionRef[];
}) {
  const { state, chapters: read, problems: tried, questions: answers } = useProgress();
  const loading = state === 'loading';
  const next = loading ? undefined : nextChapter(chapters, read);
  const today = dayOf(new Date());
  const toAnswer = dueQuestions(questions, answers, chapters, read, today).length;
  const toSolve = dueProblems([...tried.values()], tried, today).length;
  const problem = problemToTry(problems, next?.chapter.topic, tried);
  const track =
    tracks.find((t) => t.topics.some(({ slug }) => slug === next?.chapter.topic)) ?? tracks[0];
  const topic = track?.topics.find((t) => t.slug === next?.chapter.topic);

  return (
    <main id="main" className="home">
      <div className="home-words" aria-busy={loading}>
        {!loading && (
          <>
            <section className="home-next">
              {next ? (
                <>
                  {topic && (
                    <Link href={`/learn/${topic.slug}`} className="text-2xl">
                      <Sign>{topic.title}</Sign>
                    </Link>
                  )}
                  <h1>{next.chapter.title}</h1>
                  <p>{whereYouAre(next)}</p>
                  <Link href={next.href} className="main-button">
                    {next.begun ? 'Keep reading' : 'Start reading'}
                  </Link>
                </>
              ) : (
                <>
                  <h1>Every chapter is read</h1>
                  <p>What’s left is practice.</p>
                  <Link href="/problems" className="main-button">
                    Choose a problem
                  </Link>
                </>
              )}
            </section>
            <section className="home-due">
              {toAnswer + toSolve > 0 ? (
                <>
                  <h2>
                    {dueText(toAnswer, toSolve)} {toAnswer + toSolve === 1 ? 'is' : 'are'} due
                  </h2>
                  <p>
                    <Link href="/review">Review now</Link>
                  </p>
                </>
              ) : (
                <h2>
                  {state === 'offline' ? 'Progress can’t be loaded' : 'Nothing to review today'}
                </h2>
              )}
              {state === 'visitor' && <SignInTo>see your progress</SignInTo>}
              {state === 'offline' && <p>The lights are out, but the guides still work.</p>}
              {problem && (
                <p>
                  Or try a problem: <Link href={`/problems/${problem.slug}`}>{problem.title}</Link>
                </p>
              )}
            </section>
          </>
        )}
      </div>
      {track && <House track={track} chapters={chapters} here={topic?.slug} />}
    </main>
  );
}

/** A band of tiles under the cornice. */
function Frieze() {
  const tiles = Array.from({ length: 24 }, (_, i) => i * 25 + 12.5);
  return (
    <svg
      viewBox="0 0 600 25"
      preserveAspectRatio="xMidYMid slice"
      className="home-frieze"
      aria-hidden="true"
    >
      <rect width="600" height="25" fill="var(--wall-shade)" />
      <path d={tiles.map((x) => star(x, 12.5, 8)).join('')} fill="var(--trim)" />
      <path
        d={tiles.map((x) => `M${x + 12.5} 0v25`).join('')}
        stroke="var(--trim-dark)"
        strokeWidth="1"
      />
      {tiles.map((x) => (
        <circle key={x} cx={x} cy="12.5" r="2.4" fill="var(--wall-1)" />
      ))}
    </svg>
  );
}

function whereYouAre({ begun, heading, minutesLeft }: NextChapter): string {
  const time = minutesLeft === 1 ? 'one minute' : `${minutesLeft} minutes`;
  if (!begun) return `About ${time}.`;
  return heading ? `Next part: “${heading}”. About ${time} left.` : `About ${time} left.`;
}

/** One window for each topic. It fills with light as you read. */
function House({
  track,
  chapters,
  here,
}: {
  track: Track;
  chapters: WrittenChapter[];
  here: string | undefined;
}) {
  const { chapters: read } = useProgress();
  const windows = track.topics.map((topic) => ({
    ...topic,
    share: shareRead(
      chapters.filter((c) => c.topic === topic.slug),
      read,
    ),
  }));
  const lit = windows.filter((w) => w.share === 1).length;
  return (
    <section className="home-house" aria-label="Your topics">
      <svg
        viewBox="0 -60 600 60"
        preserveAspectRatio="xMidYMax meet"
        className="home-roof"
        aria-hidden="true"
      >
        <RoofProp kind="tank" x={-40} w={160} top={0} wall="var(--wall-1)" seed={4} />
        <RoofProp kind="pergola" x={380} w={200} top={0} wall="var(--wall-1)" seed={9} />
      </svg>
      <Frieze />
      <ol data-few={windows.length < 16 || undefined}>
        {windows.map(({ slug, title, short, share }, i) => {
          const percent = Math.round(share * 100);
          const name = short ?? title;
          return (
            <li key={slug}>
              <Link
                href={`/learn/${slug}`}
                aria-label={`${name}, ${percent}% read${slug === here ? ', you are here' : ''}`}
                data-here={slug === here || undefined}
                data-dark={share === 0 || undefined}
                style={{ '--lit': `${percent}%`, '--share': share } as CSSProperties}
              >
                <span aria-hidden>{name}</span>
              </Link>
              {i % 3 === 1 && (
                <svg viewBox="-2 -12 44 22" className="home-box" aria-hidden="true">
                  <FlowerBox x={0} y={0} w={40} seed={i} />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
      <div className="home-ground">
        <p>
          {lit} of {windows.length} topics are fully lit.
          {here && (
            <>
              {' '}
              The <span className="night-only">white</span>
              <span className="day-only">dark</span> window is where you are.
            </>
          )}{' '}
          <Link href={track.map.href}>{track.map.name}</Link>
        </p>
        <svg viewBox="-80 -6 300 196" aria-hidden="true">
          <Plant x={-50} ground={190} kind="olive" size={1.15} seed={2} />
          <Vine x={-12} ground={190} w={130} h={170} seed={6} />
          <Door
            x={0}
            ground={190}
            w={100}
            h={150}
            colour="var(--wood)"
            lit={lit > 0 || here !== undefined}
            lantern="both"
            inlay
          />
          <Plant x={168} ground={190} kind="flowers" size={1.2} seed={8} />
          <Plant x={198} ground={190} size={0.9} seed={3} />
        </svg>
      </div>
    </section>
  );
}
