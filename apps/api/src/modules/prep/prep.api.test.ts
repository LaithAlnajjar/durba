import type { DesignAttempt, PrepProgress, ProblemProgress } from '@lt/shared';
import { expect, it } from 'vitest';
import { signedIn, useApi, type Visitor } from '../../../test/api';

useApi();

const progressOf = (visitor: Visitor) => visitor.json<PrepProgress>('GET', '/prep/progress');
const NOTHING: PrepProgress = {
  problems: [],
  chapters: [],
  questions: [],
  designs: [],
  runs: [],
};

/** Saves one of everything. */
async function practise(visitor: Visitor, notes: string) {
  await visitor.json('PATCH', '/prep/problems/two-sum', { starred: true, notes });
  const problem = await visitor.json<ProblemProgress>('POST', '/prep/problems/two-sum/attempts', {
    result: 'solved',
    confidence: 4,
  });
  const design = await visitor.json<DesignAttempt>('POST', '/prep/designs/parking-lot/attempts', {
    scores: { goals: 2 },
    notes,
  });
  await visitor.json('POST', '/prep/answers', { question: 'hashing/counting/why', knew: true });
  await visitor.json('POST', '/prep/chapters/hashing/counting/read', { sections: [notes] });
  await visitor.json('PUT', '/prep/runs/blind75', { remaining: [notes, '3sum'], total: 3 });
  return { attempt: problem.attempts[0]?.id, design: design.id };
}

it('saves everything you do, and returns it', async () => {
  const visitor = await signedIn();
  expect(await progressOf(visitor)).toEqual(NOTHING);
  await practise(visitor, 'mine');
  expect(await progressOf(visitor)).toMatchObject({
    problems: [{ slug: 'two-sum', status: 'solved', confidence: 4, starred: true, notes: 'mine' }],
    chapters: [{ topic: 'hashing', chapter: 'counting', sections: ['mine'] }],
    questions: [{ question: 'hashing/counting/why', answers: [{ knew: true }] }],
    designs: [{ slug: 'parking-lot', scores: { goals: 2 }, notes: 'mine' }],
    runs: [{ list: 'blind75', remaining: ['mine', '3sum'], total: 3 }],
  });
});

it('never shows or changes what belongs to someone else', async () => {
  const [owner, other] = [await signedIn(), await signedIn()];
  const ids = await practise(owner, 'mine');
  const before = await progressOf(owner);
  expect(await progressOf(other)).toEqual(NOTHING);

  await practise(other, 'theirs');
  await other.send('DELETE', `/prep/problems/two-sum/attempts/${ids.attempt}`);
  await other.send('DELETE', `/prep/design-attempts/${ids.design}`);
  expect(await progressOf(owner)).toEqual(before);

  const theirs = await progressOf(other);
  expect(theirs.problems).toMatchObject([{ notes: 'theirs', attempts: [{ result: 'solved' }] }]);
  expect(theirs.problems[0]?.attempts).toHaveLength(1);
  expect(theirs.chapters[0]?.sections).toEqual(['theirs']);
  expect(theirs.questions[0]?.answers).toHaveLength(1);
  expect(theirs.runs).toMatchObject([{ remaining: ['theirs', '3sum'] }]);
});

it('removes your own tries', async () => {
  const visitor = await signedIn();
  const ids = await practise(visitor, 'mine');
  await visitor.send('DELETE', `/prep/problems/two-sum/attempts/${ids.attempt}`);
  await visitor.send('DELETE', `/prep/design-attempts/${ids.design}`);
  expect(await progressOf(visitor)).toMatchObject({
    problems: [{ status: null, attempts: [] }],
    designs: [],
  });
});

it('adds newly read sections to the ones already read', async () => {
  const visitor = await signedIn();
  const read = (sections: string[]) =>
    visitor.json<{ sections: string[] }>('POST', '/prep/chapters/hashing/counting/read', {
      sections,
    });
  await read(['start', 'one']);
  expect((await read(['one', 'two'])).sections.sort()).toEqual(['one', 'start', 'two']);
  expect((await read([])).sections).toHaveLength(3);
});

it('keeps one run for each list, and the latest one first', async () => {
  const visitor = await signedIn();
  const save = (list: string, remaining: string[]) =>
    visitor.json('PUT', `/prep/runs/${list}`, { remaining, total: 2 });
  await save('blind75', ['3sum', 'two-sum']);
  await save('durbaCore', ['coin-change']);
  await save('blind75', ['two-sum']);
  expect((await progressOf(visitor)).runs).toMatchObject([
    { list: 'blind75', remaining: ['two-sum'] },
    { list: 'durbaCore', remaining: ['coin-change'] },
  ]);
});
