import { findTopic, questionId, selfTestsIn } from '@lt/content';
import type { ReactNode } from 'react';
import { CompiledText } from '@/shared/compile-mdx';
import { getChapters, getCheatSheets } from '@/shared/guides';
import type { QuestionRef } from '@/shared/progress/due';

interface Source extends QuestionRef {
  question: string;
  answer: string;
  from: { title: string; href: string };
}

export interface ReviewCard extends QuestionRef {
  question: ReactNode;
  answer: ReactNode;
  from: { title: string; href: string };
}

/** Every question the guides ask: the self-tests, and one for each clue on a cheat sheet. */
function sources(): Source[] {
  const selfTests = getChapters().flatMap((c) =>
    selfTestsIn(c.body).map((q) => ({
      ...q,
      key: `${c.topic}/${c.slug}/${questionId(q.question)}`,
      topic: c.topic,
      chapter: c.slug,
      from: { title: c.title, href: c.href },
    })),
  );
  const clues = getCheatSheets().flatMap((sheet) =>
    sheet.patterns.map(({ clue, approach, invariant, mistake }) => ({
      key: `${sheet.topic}/cheat-sheet/${questionId(clue)}`,
      topic: sheet.topic,
      chapter: 'cheat-sheet',
      question: `You notice this: ${clue}. What do you reach for?`,
      answer: `${approach}.\n\n**Always true:** ${invariant}.\n\n**Common mistake:** ${mistake}.`,
      from: { title: `${findTopic(sheet.topic)?.title}: cheat sheet`, href: sheet.href },
    })),
  );
  return [...selfTests, ...clues];
}

/** Only what is needed to count the questions that are due. */
export const getQuestionRefs = (): QuestionRef[] =>
  sources().map(({ key, topic, chapter }) => ({ key, topic, chapter }));

export const getReviewCards = (): ReviewCard[] =>
  sources().map(({ question, answer, ...rest }) => ({
    ...rest,
    question: <CompiledText source={question} format="md" components={{}} />,
    answer: <CompiledText source={answer} format="md" components={{}} />,
  }));
