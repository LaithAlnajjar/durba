'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { PracticeList } from '@/shared/problems/practice-list';
import { ChapterLights } from '@/shared/progress/chapter-lights';
import { Sign, streetArabic } from '@/shared/sign';
import type { RoadTopic } from './roadmap';
import type { Standing } from './roadmap-rules';

/** One topic over the map: what it needs, its chapters, then its problems in stages. */
export function TopicPanel({
  topic,
  needs,
  leadsTo,
  standing,
  list,
  onClose,
}: {
  topic: RoadTopic;
  needs: RoadTopic[];
  leadsTo: RoadTopic[];
  standing: Standing | undefined;
  list: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const chapters = standing?.chapters ?? [];
  const problems = standing?.problems ?? [];
  const stages = [...Map.groupBy(problems, (p) => p.stage ?? 'More from this list')];

  return (
    <dialog
      ref={dialog}
      className="road-panel"
      aria-label={topic.title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
          <X size={20} aria-hidden />
        </button>
        <h2>
          <Sign arabic={streetArabic(topic.arabic)}>{topic.title}</Sign>
        </h2>
        <p className="mt-4 text-lg">{topic.summary}</p>
        <dl className="road-links">
          <Neighbours name="Builds on" topics={needs} />
          <Neighbours name="Leads to" topics={leadsTo} />
        </dl>

        <section>
          <h3>Read</h3>
          {chapters.length > 0 ? (
            <ol className="divide-y divide-line">
              {chapters.map(({ chapter: c }) => (
                <li key={c.slug}>
                  <Link href={c.href} className="road-chapter">
                    {c.title}
                    <ChapterLights topic={c.topic} chapter={c.slug} sections={c.sections} />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted">The guide isn’t written yet.</p>
          )}
        </section>

        <section>
          <h3>Solve</h3>
          {stages.map(([stage, mine]) => (
            <section key={stage}>
              {stages.length > 1 && <h4>{stage}</h4>}
              <PracticeList problems={mine} />
            </section>
          ))}
          {stages.length === 0 && <p className="text-muted">{list} has no problems here.</p>}
        </section>
      </div>
    </dialog>
  );
}

function Neighbours({ name, topics }: { name: string; topics: RoadTopic[] }) {
  if (topics.length === 0) return null;
  return (
    <div>
      <dt>{name}</dt>
      {topics.map((t) => (
        <dd key={t.slug}>
          <a href={`#${t.slug}`}>{t.short ?? t.title}</a>
        </dd>
      ))}
    </div>
  );
}
