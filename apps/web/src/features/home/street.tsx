'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { dueText } from '@/shared/progress/due';
import { useProgress } from '@/shared/progress/progress';
import { Sign } from '@/shared/sign';
import { ArchedWindow, Cornice, Door, FlowerBox, Lantern, Plant, RoofProp } from '@/shared/town';
import type { Track } from './home';
import { type HomeProblem, shareRead } from './home-rules';

/** The street below home: a building each for review, practice and system design. */
export function Street({
  toAnswer,
  toSolve,
  problem,
  problemTopic,
  design,
  chapters,
}: {
  toAnswer: number;
  toSolve: number;
  problem: HomeProblem | undefined;
  problemTopic: Track['topics'][number] | undefined;
  design: Track | undefined;
  chapters: WrittenChapter[];
}) {
  const { chapters: read } = useProgress();
  const due = toAnswer + toSolve;
  const designShare = (design?.topics ?? []).map((t) =>
    shareRead(
      chapters.filter((c) => c.topic === t.slug),
      read,
    ),
  );
  const designRead = designShare.filter((s) => s === 1).length;
  return (
    <section id="today" className="home-street" aria-labelledby="home-street-title">
      <h2 id="home-street-title">More for today</h2>
      <div>
        <Building
          name="Review"
          arabic="المراجعة"
          title={due > 0 ? `${dueText(toAnswer, toSolve)} due` : 'Nothing due today'}
          text={
            due > 0
              ? 'What you read a few days ago, asked again before it fades.'
              : 'Come back tomorrow. Each time you still know it, the wait gets longer.'
          }
          href="/review"
          link={due > 0 ? 'Review now' : 'See what you’ve done'}
        >
          <ReviewHouse lit={read.size > 0} due={due} />
        </Building>
        <Building
          name="Practice"
          arabic="التدريب"
          title={problem?.title ?? 'Choose a problem'}
          text={
            problemTopic
              ? `The next problem in ${problemTopic.short ?? problemTopic.title} that you haven’t solved yet.`
              : 'Pick one from the bank, or let Durba pick one for you.'
          }
          href={problem ? `/problems/${problem.slug}` : '/problems'}
          link={problem ? 'Try it' : 'See the problems'}
        >
          <Shop />
        </Building>
        {design && (
          <Building
            name="System design"
            arabic="تصميم الأنظمة"
            title={`${designRead} of ${designShare.length} topics read`}
            text="How big systems are built, for the second half of the interview."
            href={design.map.href}
            link={design.map.name}
          >
            <TallHouse lit={designShare} />
          </Building>
        )}
      </div>
    </section>
  );
}

function Building({
  name,
  arabic,
  title,
  text,
  href,
  link,
  children,
}: {
  name: string;
  arabic?: string;
  title: string;
  text: string;
  href: string;
  link: string;
  children: ReactNode;
}) {
  return (
    <article>
      <div className="home-plot">{children}</div>
      <Sign arabic={arabic}>{name}</Sign>
      <h3>{title}</h3>
      <p>{text}</p>
      <Link href={href}>
        {link} <ArrowRight size={18} aria-hidden />
      </Link>
    </article>
  );
}

/** Review: lit by what you've read, with lanterns at the door when something is due. */
function ReviewHouse({ lit, due }: { lit: boolean; due: number }) {
  const wall = 'var(--wall-2)';
  return (
    <svg viewBox="0 -70 260 300" aria-hidden="true">
      <RoofProp kind="dome" x={20} w={220} top={40} wall={wall} seed={3} />
      <path d="M20 40h220v190H20z" fill={wall} />
      <Cornice x={20} y={42} w={220} />
      {[0, 1, 2].map((c) => (
        <ArchedWindow key={c} x={46 + c * 64} sill={128} w={40} h={58} lit={lit} wall={wall} />
      ))}
      <FlowerBox x={104} y={133} w={52} seed={5} />
      <rect x="20" y="216" width="220" height="14" fill="var(--trim-dark)" />
      <Door x={98} ground={230} w={64} h={74} colour="#2f9184" lit={due > 0} />
      <Lantern x={86} y={176} lit={due > 0} />
      <Lantern x={174} y={176} lit={due > 0} />
      <Plant x={40} ground={226} kind="flowers" seed={4} />
    </svg>
  );
}

/** Practice: a shop with a striped awning. */
function Shop() {
  const wall = 'var(--wall-4)';
  const stripes = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg viewBox="0 -70 260 300" aria-hidden="true">
      <RoofProp kind="tank" x={30} w={200} top={58} wall={wall} seed={8} />
      <path d="M30 58h200v172H30z" fill={wall} />
      <Cornice x={30} y={60} w={200} />
      {[0, 1].map((c) => (
        <ArchedWindow key={c} x={70 + c * 84} sill={132} w={36} h={50} lit={false} wall={wall} />
      ))}
      {stripes.map((i) => (
        <path
          key={i}
          d={`M${34 + i * 21.3} 150h21.3l-2 22h-17.3z`}
          fill={i % 2 ? 'var(--wall-1)' : 'var(--wood)'}
        />
      ))}
      <path
        d={stripes.map((i) => `M${34 + i * 21.3} 172a10.6 6 0 0 0 21.3 0`).join('')}
        fill="var(--wood)"
      />
      <rect x="44" y="182" width="172" height="34" fill="var(--window-dark)" />
      <path d="M130 182v34M44 182h172" stroke={wall} strokeWidth="4" />
      <rect x="30" y="216" width="200" height="14" fill="var(--trim-dark)" />
      <Plant x={200} ground={226} seed={9} />
    </svg>
  );
}

/** System design: a tall house with a window for each of its topics. */
function TallHouse({ lit }: { lit: number[] }) {
  const wall = 'var(--wall-5)';
  const cols = 3;
  const rows = Math.ceil(lit.length / cols);
  const top = 220 - 36 - rows * 50 - 30;
  return (
    <svg viewBox="0 -70 260 300" aria-hidden="true">
      <RoofProp kind="pergola" x={50} w={160} top={top} wall={wall} seed={2} />
      <path d={`M50 ${top}h160V230H50z`} fill={wall} />
      <Cornice x={50} y={top + 2} w={160} />
      {lit.map((share, i) => (
        <ArchedWindow
          // biome-ignore lint/suspicious/noArrayIndexKey: one window per topic, always in order
          key={i}
          x={68 + (i % cols) * 46}
          sill={top + 70 + Math.floor(i / cols) * 50}
          w={30}
          h={40}
          lit={share === 1}
          wall={wall}
        />
      ))}
      <rect x="50" y="216" width="160" height="14" fill="var(--trim-dark)" />
      <Door x={106} ground={230} w={48} h={60} colour="#4f78b5" lit={lit.some((s) => s === 1)} />
    </svg>
  );
}
