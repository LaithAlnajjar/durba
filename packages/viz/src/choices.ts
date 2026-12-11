import type { Step } from './define';
import type { Tone, TreeItem, Value } from './views';

/** The tree of choices that a search walks through. Nodes appear as they are reached. */
export class Choices {
  readonly nodes: TreeItem[];

  constructor(planned: TreeItem[] = []) {
    this.nodes = planned.map(({ id, value, parent, side }) => ({
      id,
      value,
      parent,
      side,
      hidden: true,
    }));
  }

  /** Shows a node, and says which place it has. Its parent waits from now on. */
  open(item: Omit<TreeItem, 'hidden'>): void {
    const planned = this.nodes.find((node) => node.id === item.id);
    if (planned) Object.assign(planned, item, { hidden: false });
    else this.nodes.push({ ...item });
  }

  tone(id: string, tone: Tone, note?: string): void {
    const node = this.nodes.find((item) => item.id === id);
    if (!node) return;
    node.tone = tone;
    if (note !== undefined) node.note = note;
  }
}

/**
 * Runs a search twice: once to find out which nodes there will be, and once to show them. That way
 * every node has its final place from the start, and nothing jumps.
 */
export function* withChoices<T>(
  search: (choices: Choices) => Generator<Step, T>,
): Generator<Step, T> {
  const draft = new Choices();
  const rehearsal = search(draft);
  while (!rehearsal.next().done);
  return yield* search(new Choices(draft.nodes));
}

export const listOf = (values: Value[]) => `[${values.join(', ')}]`;

/** For searches over a few small numbers. Trees grow quickly. */
export const refuseNumbers = (nums: number[], most: number) =>
  nums.length > most || nums.some((n) => !Number.isInteger(n) || Math.abs(n) > 99)
    ? `Use up to ${most} whole numbers from -99 to 99. The tree grows quickly.`
    : undefined;
