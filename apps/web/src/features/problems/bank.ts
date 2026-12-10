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

/** A topic's practice list, with the name and difficulty of each problem filled in. */
export function getPractice(topic: string) {
  const stages = practice.find((t) => t.topic === topic)?.stages ?? [];
  return stages.map(({ title, problems }) => ({
    title,
    problems: problems.flatMap(({ slug, lesson, must = false, chapter }) => {
      const problem = getProblems().find((p) => p.slug === slug);
      if (!problem) return [];
      return { slug, title: problem.title, difficulty: problem.difficulty, lesson, must, chapter };
    }),
  }));
}

export function slugsWithVisualizer(): Set<string> {
  return new Set(
    practice.flatMap((t) =>
      t.stages.flatMap((s) => s.problems.filter((p) => p.visualizer).map((p) => p.slug)),
    ),
  );
}
