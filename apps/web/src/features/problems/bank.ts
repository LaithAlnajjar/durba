import { join } from 'node:path';
import {
  durbaList,
  durbaUpdated,
  evidenceFor,
  findTopic,
  type Hints,
  loadArticle,
  loadHints,
  loadOwnProblems,
  loadProblems,
  type OwnProblem,
  type Problem,
  parseArticle,
  practice,
  reports,
} from '@lt/content';
import { getChapters } from '@/shared/guides';
import type { PlacedProblem, PracticeRow } from '@/shared/problems/practice-list';

const dir = join(process.cwd(), '../../packages/content/problems');

let problems: Problem[] | undefined;
let ownProblems: Map<string, OwnProblem> | undefined;
let placedProblems: PlacedProblem[] | undefined;
let hints: Record<string, Hints> | undefined;

/** Read once per process: the imported data only changes when the import script runs. */
export function getProblems(): Problem[] {
  problems ??= loadProblems(dir);
  return problems;
}

/** Set for the problems we wrote up ourselves. The rest of the bank is imported. */
export function getOwnProblem(slug: string): OwnProblem | undefined {
  ownProblems ??= new Map(loadOwnProblems(dir).map((p) => [p.slug, p]));
  return ownProblems.get(slug);
}

export function getHints(slug: string): Hints | undefined {
  hints ??= loadHints(dir);
  return getOwnProblem(slug) ?? hints[slug];
}

export function getArticle(slug: string) {
  const own = getOwnProblem(slug);
  return own ? parseArticle(own.body) : loadArticle(dir, slug);
}

/** Why a problem is in our own list: what it teaches, and who was asked it. */
export function getReason(slug: string) {
  return {
    teaches: lessonOf(slug),
    evidence: evidenceFor(slug, reports, durbaUpdated),
  };
}

const lessonOf = (slug: string) =>
  durbaList.find((e) => e.slug === slug)?.teaches ??
  practice.flatMap((t) => t.stages.flatMap((s) => s.problems)).find((p) => p.slug === slug)?.lesson;

/** What we wrote about a problem ourselves, and where the guides teach it. */
export function getNotes(slug: string) {
  const entries = practice.flatMap(({ topic, stages }) =>
    stages.flatMap((s) => s.problems.filter((p) => p.slug === slug).map((p) => ({ topic, ...p }))),
  );
  const own = getOwnProblem(slug);
  return {
    summary: own?.summary ?? entries[0]?.summary,
    example: own?.example ?? entries[0]?.example,
    visualizer: entries[0]?.visualizer,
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

/** Where a problem outside our own list belongs. Core Skills have no default. */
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
 * our own list, then the rest of the bank.
 */
export function getPlacedProblems(): PlacedProblem[] {
  placedProblems ??= placeProblems();
  return placedProblems;
}

/** The whole bank, topic by topic. Core Skills without a place come last. */
export function getProblemsInStudyOrder(): Problem[] {
  const order = new Map(getPlacedProblems().map((p, i) => [p.slug, i]));
  const at = (p: Problem) => order.get(p.slug) ?? order.size;
  return getProblems().toSorted((a, b) => at(a) - at(b));
}

/** The topic a problem is sorted under, or its own group for a Core Skill without one. */
export function getTopicName(slug: string): string {
  const topic = getPlacedProblems().find((p) => p.slug === slug)?.topic;
  const problem = getProblems().find((p) => p.slug === slug);
  return (topic && findTopic(topic)?.title) ?? problem?.pattern ?? '';
}

function placeProblems(): PlacedProblem[] {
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
  for (const { slug, topic } of durbaList) place(slug, { topic }, { lesson: lessonOf(slug) });
  for (const { slug, pattern } of getProblems()) {
    const topic = TOPIC_OF_PATTERN[pattern];
    if (topic) place(slug, { topic });
  }
  return [...placed.values()];
}

/** Topics that are a way of solving. The others show in the task itself, such as linked lists. */
const PATTERN_TOPICS = [
  'hashing',
  'two-pointers',
  'sliding-window',
  'prefix-sums',
  'binary-search',
  'stacks-queues',
  'intervals',
  'heaps',
  'backtracking',
  'graph-traversal',
  'topological-sort',
  'union-find',
  'shortest-paths',
  'greedy',
  'dp-foundations',
  'dp-grids-strings',
  'dp-advanced',
  'bits',
];

/** Problems we describe ourselves, for guessing the pattern from the task. */
export function getDescribedProblems() {
  return getPlacedProblems().flatMap(({ slug, title, topic }) => {
    const { summary } = getNotes(slug);
    if (!summary || !PATTERN_TOPICS.includes(topic)) return [];
    return [{ slug, title, topic, summary, lesson: lessonOf(slug) }];
  });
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
