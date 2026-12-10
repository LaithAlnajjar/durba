'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import {
  newRound,
  type PatternProblem,
  type PatternQuestion,
  TOPICS_NEEDED,
} from './which-pattern-rules';

export interface DescribedProblem extends PatternProblem {
  title: string;
  description: ReactNode;
  lesson: string | undefined;
}

/** A short round: read a task, then say which pattern you would try. Nothing is saved. */
export function WhichPattern({
  problems,
  topicNames,
  known,
}: {
  problems: DescribedProblem[];
  topicNames: Record<string, string>;
  known: ReadonlySet<string>;
}) {
  const [round, setRound] = useState<PatternQuestion<DescribedProblem>[]>([]);
  const [position, setPosition] = useState(0);
  const [chosen, setChosen] = useState<string>();
  const [right, setRight] = useState(0);
  const patterns = new Set(problems.map((p) => p.topic).filter((t) => known.has(t)));

  function start() {
    setRound(newRound(problems, known));
    setPosition(0);
    setChosen(undefined);
    setRight(0);
  }

  if (patterns.size < TOPICS_NEEDED) {
    return (
      <p className="text-muted">
        This opens once you have read a chapter in {TOPICS_NEEDED} different patterns. So far it is{' '}
        {patterns.size}.
      </p>
    );
  }

  const current = round[position];
  if (!current) {
    return (
      <>
        {round.length > 0 && (
          <p className="mb-5 text-lg" role="status">
            {right} of {round.length} right.
          </p>
        )}
        <button type="button" className="quiet-button" onClick={start}>
          {round.length > 0 ? 'Another round' : 'Start a round'}
        </button>
      </>
    );
  }

  const { problem, options } = current;
  return (
    <div className="review-card">
      <p className="text-muted">
        {position + 1} of {round.length}
      </p>
      <div className="prose prose-small">{problem.description}</div>
      <fieldset className="pattern-options">
        <legend>Which pattern would you try?</legend>
        {options.map((topic) => (
          <button
            key={topic}
            type="button"
            className="quiet-button"
            disabled={chosen !== undefined}
            data-result={
              chosen === undefined
                ? undefined
                : topic === problem.topic
                  ? 'right'
                  : topic === chosen
                    ? 'wrong'
                    : undefined
            }
            onClick={() => {
              setChosen(topic);
              if (topic === problem.topic) setRight(right + 1);
            }}
          >
            {topicNames[topic]}
          </button>
        ))}
      </fieldset>
      {chosen && (
        <div role="status">
          <p>
            {chosen === problem.topic ? 'Yes. ' : `We use: ${topicNames[problem.topic]}. `}
            This is{' '}
            <Link
              href={`/problems/${problem.slug}`}
              className="text-accent underline underline-offset-4"
            >
              {problem.title}
            </Link>
            .{problem.lesson && ` ${problem.lesson}.`}
          </p>
          <button
            type="button"
            className="main-button mt-5"
            onClick={() => {
              setPosition(position + 1);
              setChosen(undefined);
            }}
          >
            {position + 1 < round.length ? 'Next' : 'Finish'}
          </button>
        </div>
      )}
    </div>
  );
}
