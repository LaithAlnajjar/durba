import { join } from 'node:path';
import {
  findTopic,
  type Hints,
  loadArticle,
  loadHints,
  loadProblems,
  type PracticeProblem,
  type Problem,
  practice,
} from '@lt/content';
import { getChapters } from '@/shared/guides';
import type { PlacedProblem, PracticeRow } from '@/shared/problems/practice-list';

const dir = join(process.cwd(), '../../packages/content/problems');

let problems: Problem[] | undefined;
let hints: Record<string, Hints> | undefined;

/** Read once per process: the imported data only changes when the import script runs. */
export function getProblems(): Problem[] {
  problems ??= loadProblems(dir);
  return problems;
}

export function getHints(slug: string): Hints | undefined {
  hints ??= loadHints(dir);
  return hints[slug];
}

export const getArticle = (slug: string) => loadArticle(dir, slug);

/** What we wrote about a problem ourselves, and where the guides teach it. */
export function getNotes(slug: string) {
  const entries = practice.flatMap(({ topic, stages }) =>
    stages.flatMap((s) => s.problems.filter((p) => p.slug === slug).map((p) => ({ topic, ...p }))),
  );
  return {
    problem: entries[0] as PracticeProblem | undefined,
    taughtIn: entries.map(({ topic, chapter }) => {
      const written = getChapters().find((c) => c.topic === topic && c.slug === chapter);
      return {
        topic: findTopic(topic)?.title ?? topic,
        title: written?.title ?? findTopic(topic)?.title ?? topic,
        href: written?.href ?? `/learn/${topic}`,
      };
    }),
  };
}

/** Where a problem belongs until a guide's practice list says more. Core Skills have no default. */
const TOPIC_OF_PATTERN: Record<string, string> = {
  'Arrays & Hashing': 'arrays-strings',
  'Two Pointers': 'two-pointers',
  'Sliding Window': 'sliding-window',
  'Binary Search': 'binary-search',
  Stack: 'stacks-queues',
  'Linked List': 'linked-lists',
  Intervals: 'intervals',
  Trees: 'binary-trees',
  Tries: 'tries',
  'Heap / Priority Queue': 'heaps',
  Backtracking: 'backtracking',
  Graphs: 'graph-traversal',
  'Advanced Graphs': 'shortest-paths',
  Greedy: 'greedy',
  '1-D Dynamic Programming': 'dp-foundations',
  '2-D Dynamic Programming': 'dp-grids-strings',
  'Bit Manipulation': 'bits',
  'Math & Geometry': 'maths-geometry',
};

/**
 * Every problem under exactly one topic: first those from the practice lists, stage by stage, then
 * the rest of the bank.
 */
export function getPlacedProblems(): PlacedProblem[] {
  const bySlug = new Map(getProblems().map((p) => [p.slug, p]));
  const placed = new Map<string, PlacedProblem>();
  const place = (
    slug: string,
    rest: Omit<PlacedProblem, keyof PracticeRow | 'lists'>,
    own = {},
  ) => {
    const problem = bySlug.get(slug);
    if (!problem || placed.has(slug)) return;
    const { title, difficulty, lists } = problem;
    const onLeetcode = !lists.includes('coreSkills');
    placed.set(slug, { slug, title, difficulty, lists, onLeetcode, ...own, ...rest });
  };
  for (const { topic, stages } of practice) {
    for (const stage of stages) {
      for (const { slug, lesson, must } of stage.problems) {
        place(slug, { topic, stage: stage.title }, { lesson, must });
      }
    }
  }
  for (const { slug, pattern } of getProblems()) {
    const topic = TOPIC_OF_PATTERN[pattern];
    if (topic) place(slug, { topic });
  }
  return [...placed.values()];
}

/** A topic's practice list, with the name and difficulty of each problem filled in. */
export function getPractice(topic: string) {
  const stages = practice.find((t) => t.topic === topic)?.stages ?? [];
  return stages.map(({ title, problems }) => ({
    title,
    problems: problems.flatMap(
      ({ slug, lesson, must, chapter }): (PracticeRow & { chapter?: string })[] => {
        const problem = getProblems().find((p) => p.slug === slug);
        if (!problem) return [];
        const onLeetcode = !problem.lists.includes('coreSkills');
        const { title, difficulty } = problem;
        return [{ slug, title, difficulty, lesson, must, chapter, onLeetcode }];
      },
    ),
  }));
}

export function slugsWithVisualizer(): Set<string> {
  return new Set(
    practice.flatMap((t) =>
      t.stages.flatMap((s) => s.problems.filter((p) => p.visualizer).map((p) => p.slug)),
    ),
  );
}
