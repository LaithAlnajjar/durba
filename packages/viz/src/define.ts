import type { Tone, Value, View } from './views';

export interface Step {
  /** Names of the marked code lines this step is on. */
  at: string | string[];
  /** One sentence about what just happened. */
  say: string;
  view: View[];
  /** This step's row in the dry-run table. Steps without one are left out of it. */
  row?: Record<string, Value>;
}

// biome-ignore lint/suspicious/noExplicitAny: inputs are plain JSON, with a shape per algorithm
export type Input = Record<string, any>;

export interface Algorithm<I extends Input = Input> {
  title: string;
  /**
   * The code shown beside the steps. A line ending in `# @name` (or `// @name`) can be highlighted
   * by steps with `at: 'name'`. Markers are removed before anyone sees them.
   */
  python: string;
  typescript: string;
  /** How to call that code, using the input's names as variables. The tests run it. */
  call: { python: string; typescript: string };
  /** The example people see first. */
  input: I;
  /** Further inputs on which the steps must agree with the real code. Include awkward ones. */
  alsoCheck: I[];
  /** Why an edited input can't be shown, if it can't. */
  refuse?(input: I): string | undefined;
  /** What each colour means in this walkthrough. Only list the ones it uses. */
  legend?: Partial<Record<Tone, string>>;
  /** Yields the steps and returns the answer. */
  run(input: I): Generator<Step, unknown>;
}

export function defineAlgorithm<I extends Input>(algorithm: Algorithm<I>): Algorithm<I> {
  return algorithm;
}

/** A walkthrough longer than this is tiring to watch, and an endless one would hang the page. */
export const MAX_STEPS = 80;

export function trace<I extends Input>(
  algorithm: Algorithm<I>,
  input: I,
): { steps: Step[]; result: unknown } {
  const steps: Step[] = [];
  // The run may change its input in place, and the caller still needs the original.
  const run = algorithm.run(structuredClone(input));
  for (;;) {
    const next = run.next();
    if (next.done) return { steps, result: next.value };
    // A snapshot, so later changes to the same array don't rewrite earlier steps.
    steps.push(structuredClone(next.value));
    if (steps.length > MAX_STEPS) {
      throw new Error(`That takes more than ${MAX_STEPS} steps. Try a smaller input.`);
    }
  }
}
