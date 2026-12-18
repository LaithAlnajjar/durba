import { join } from 'node:path';
import {
  type AskedProblem,
  askedProblems,
  durbaList,
  durbaUpdated,
  findTopic,
  type Hints,
  loadArticle,
  loadHints,
  loadOwnProblems,
  loadProblems,
  type OwnProblem,
  type Problem,
  parseArticle,
  patternTopics,
  practice,
  recentReports,
  reports,
  type Topic,
  topicOfPattern,
} from '@lt/content';
import { getChapters } from '@/shared/guides';
import type { PlacedProblem, PracticeRow } from '@/shared/problems/practice-list';

const dir = join(process.cwd(), '../../packages/content/problems');

let problems: Problem[] | undefined;
let problemsBySlug: Map<string, Problem> | undefined;
let ownProblems: Map<string, OwnProblem> | undefined;
let placedProblems: PlacedProblem[] | undefined;
let placedBySlug: Map<string, PlacedProblem> | undefined;
let asked: Map<string, AskedProblem> | undefined;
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

/** What a problem on our own list teaches, and who was asked it. */
export function getReason(slug: string) {
  return {
    teaches: durbaList.some((e) => e.slug === slug) ? lessonOf(slug) : undefined,
    asked: getAsked().get(slug),
  };
}

/** Every problem that companies asked, by slug. */
export function getAsked(): Map<string, AskedProblem> {
  asked ??= new Map(
    askedProblems(recentReports(reports, durbaUpdated), durbaUpdated).map((p) => [p.slug, p]),
  );
  return asked;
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

/** The curriculum topic a problem belongs to, if any. */
export function getTopic(slug: string): Topic | undefined {
  placedBySlug ??= new Map(getPlacedProblems().map((p) => [p.slug, p]));
  const topicSlug = placedBySlug.get(slug)?.topic;
  return topicSlug ? findTopic(topicSlug) : undefined;
}

/** The topic a problem is sorted under, or its own group for a Core Skill without one. */
export function getTopicName(slug: string): string {
  problemsBySlug ??= new Map(getProblems().map((p) => [p.slug, p]));
  return getTopic(slug)?.title ?? problemsBySlug.get(slug)?.pattern ?? '';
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
    const topic = topicOfPattern[pattern];
    if (topic) place(slug, { topic });
  }
  return [...placed.values()];
}

/** Problems we describe ourselves, for guessing the pattern from the task. */
export function getDescribedProblems() {
  return getPlacedProblems().flatMap(({ slug, title, topic }) => {
    const { summary } = getNotes(slug);
    if (!summary || !patternTopics.includes(topic)) return [];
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
