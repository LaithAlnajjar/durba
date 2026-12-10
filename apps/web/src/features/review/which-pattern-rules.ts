/** A problem described without its name, to practise seeing which pattern fits. */
export interface PatternProblem {
  slug: string;
  topic: string;
}

export interface PatternQuestion<T> {
  problem: T;
  /** Topics, the right one among them. */
  options: string[];
}

export const ROUND = 8;
const OPTIONS = 4;
/** With fewer topics than this there is nothing to tell apart. */
export const TOPICS_NEEDED = 3;

/** A round of different problems from the topics you know, or none if those are too few. */
export function newRound<T extends PatternProblem>(
  problems: T[],
  known: ReadonlySet<string>,
  random: () => number = Math.random,
): PatternQuestion<T>[] {
  const mine = problems.filter((p) => known.has(p.topic));
  const topics = [...new Set(mine.map((p) => p.topic))];
  if (topics.length < TOPICS_NEEDED) return [];
  return shuffle(mine, random)
    .slice(0, ROUND)
    .map((problem) => {
      const others = shuffle(
        topics.filter((t) => t !== problem.topic),
        random,
      ).slice(0, OPTIONS - 1);
      return { problem, options: shuffle([problem.topic, ...others], random) };
    });
}

function shuffle<T>(items: T[], random: () => number): T[] {
  return items
    .map((item) => ({ item, at: random() }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);
}
