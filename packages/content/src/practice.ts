/** One problem in a topic's practice list, with everything we write about it ourselves. */
export interface PracticeProblem {
  slug: string;
  /** What to learn from it, in a few words. */
  lesson: string;
  must?: boolean;
  /**
   * The task in our own words, never copied from LeetCode, and a small example of our own. Both are
   * missing for the problems in problems/own, which bring theirs along.
   */
  summary?: string;
  example?: { input: string; output: string; why?: string };
  /** The chapter (slug) in this topic that teaches the idea. */
  chapter?: string;
  /** A walkthrough from packages/viz that solves this problem. */
  visualizer?: string;
}

export interface PracticeStage {
  title: string;
  problems: PracticeProblem[];
}

export interface TopicPractice {
  topic: string;
  stages: PracticeStage[];
}
