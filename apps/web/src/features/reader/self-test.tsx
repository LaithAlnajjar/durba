'use client';

import { questionId } from '@lt/content/questions';
import type { ReactNode } from 'react';
import { KnewIt } from '@/shared/progress/knew-it';
import { useReading } from './reading';

/** A question with a folded answer. How you did decides when Review asks it again. */
export function SelfTest({ question, children }: { question: string; children: ReactNode }) {
  const reading = useReading();
  return (
    <details className="self-test">
      <summary>
        {question}
        <span className="answer-toggle" />
      </summary>
      <div>
        {children}
        {reading && (
          <KnewIt question={`${reading.topic}/${reading.chapter}/${questionId(question)}`} />
        )}
      </div>
    </details>
  );
}
