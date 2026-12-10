import { defineAlgorithm } from '../define';
import type { ListItem } from '../views';

export const cycleStart = defineAlgorithm<{ values: number[]; entry: number }>({
  title: 'The fast one catches the slow one',
  python: `
def cycle_start(head: ListNode | None) -> ListNode | None:
    slow = fast = head  # @start
    while fast and fast.next:
        slow = slow.next  # @move
        fast = fast.next.next  # @move
        if slow is fast:
            break  # @meet
    else:
        return None  # @none
    slow = head  # @restart
    while slow is not fast:
        slow = slow.next  # @walk
        fast = fast.next  # @walk
    return slow  # @end
`,
  typescript: `
function cycleStart(head: ListNode | null): ListNode | null {
  let slow = head; // @start
  let fast = head; // @start
  while (fast?.next) {
    slow = slow!.next; // @move
    fast = fast.next.next; // @move
    if (slow === fast) break; // @meet
  }
  if (!fast?.next) return null; // @none
  slow = head; // @restart
  while (slow !== fast) {
    slow = slow!.next; // @walk
    fast = fast!.next; // @walk
  }
  return slow; // @end
}
`,
  call: {
    python:
      '(lambda ns: ([setattr(a, "next", b) for a, b in zip(ns, ns[1:])], setattr(ns[-1], "next", ns[entry] if entry >= 0 else None), getattr(cycle_start(ns[0]), "val", None))[-1])([ListNode(v) for v in values])',
    typescript:
      '(() => { const ns = values.map((v: number) => new ListNode(v)); ns.forEach((n: ListNode, i: number) => { n.next = ns[i + 1] ?? (entry >= 0 ? ns[entry] : null); }); return cycleStart(ns[0])?.val ?? null; })()',
  },
  input: { values: [1, 2, 3, 4, 5, 6], entry: 2 },
  alsoCheck: [
    { values: [1], entry: -1 },
    { values: [1], entry: 0 },
    { values: [1, 2], entry: 0 },
    { values: [1, 2, 3, 4], entry: -1 },
    { values: [1, 2, 3, 4, 5, 6, 7], entry: 5 },
  ],
  refuse: ({ values, entry }) => {
    if (values.length < 1 || values.length > 8) return 'Use one to eight values.';
    if (new Set(values).size !== values.length)
      return 'Use different values, so you can tell the nodes apart.';
    return entry < -1 || entry >= values.length
      ? 'entry is a position in the list, or -1 for no loop.'
      : undefined;
  },
  legend: { here: 'slow', waiting: 'fast', found: 'Both on the same node' },
  *run({ values, entry }) {
    const after = (i: number | null) => {
      if (i === null) return null;
      return i + 1 < values.length ? i + 1 : entry >= 0 ? entry : null;
    };
    let slow: number | null = 0;
    let fast: number | null = 0;
    const name = (i: number | null) => (i === null ? 'the end' : String(values[i]));
    const view = () => {
      const nodes = values.map((value, i): ListItem => {
        const next = after(i);
        const node: ListItem = { id: String(i), value, next: next === null ? null : String(next) };
        if (i === slow && i === fast) node.tone = 'found';
        else if (i === slow) node.tone = 'here';
        else if (i === fast) node.tone = 'waiting';
        return node;
      });
      const pointers = [
        { name: 'slow', at: slow === null ? null : String(slow) },
        { name: 'fast', at: fast === null ? null : String(fast) },
      ];
      return [{ kind: 'list' as const, nodes, pointers }];
    };
    const row = (phase: string) => ({ Phase: phase, slow: name(slow), fast: name(fast) });
    yield { at: 'start', say: 'Both start at the first node.', view: view(), row: row('start') };
    let met = false;
    while (fast !== null && after(fast) !== null) {
      slow = after(slow);
      fast = after(after(fast));
      met = slow === fast;
      yield {
        at: met ? 'meet' : 'move',
        say: met
          ? `slow goes one step and fast goes two. They meet at ${name(slow)}, so there is a loop.`
          : `slow goes one step to ${name(slow)}. fast goes two, to ${name(fast)}.`,
        view: view(),
        row: row(met ? 'they meet' : 'chase'),
      };
      if (met) break;
    }
    if (!met) {
      yield {
        at: 'none',
        say: 'fast has reached the end. A list with an end has no loop.',
        view: view(),
      };
      return null;
    }
    slow = 0;
    yield {
      at: 'restart',
      say: 'Put slow back at the first node. From now on, both go one step at a time.',
      view: view(),
      row: row('slow goes back'),
    };
    while (slow !== fast) {
      slow = after(slow);
      fast = after(fast);
      yield {
        at: 'walk',
        say: `One step each: slow is at ${name(slow)} and fast is at ${name(fast)}.`,
        view: view(),
        row: row('walk'),
      };
    }
    yield {
      at: 'end',
      say: `They meet again at ${name(slow)}. That is where the loop begins.`,
      view: view(),
    };
    return values[slow as number];
  },
});
