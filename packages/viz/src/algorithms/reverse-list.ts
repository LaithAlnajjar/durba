import { defineAlgorithm } from '../define';
import type { ListItem } from '../views';

export const reverseList = defineAlgorithm<{ values: number[] }>({
  title: 'Turn one arrow at a time',
  python: `
def reverse_list(head: ListNode | None) -> ListNode | None:
    previous = None  # @start
    current = head  # @start
    while current:
        after = current.next  # @save
        current.next = previous  # @turn
        previous = current  # @step
        current = after  # @step
    return previous  # @end
`,
  typescript: `
function reverseList(head: ListNode | null): ListNode | null {
  let previous: ListNode | null = null; // @start
  let current = head; // @start
  while (current) {
    const after: ListNode | null = current.next; // @save
    current.next = previous; // @turn
    previous = current; // @step
    current = after; // @step
  }
  return previous; // @end
}
`,
  call: {
    python: 'list_to_array(reverse_list(list_from(values)))',
    typescript: 'listToArray(reverseList(listFrom(values)))',
  },
  input: { values: [3, 7, 1, 5] },
  alsoCheck: [{ values: [] }, { values: [4] }, { values: [1, 2] }],
  refuse: ({ values }) => (values.length > 8 ? 'Use up to eight values.' : undefined),
  legend: { here: 'The node you are on', lit: 'Already turned' },
  *run({ values }) {
    const next: (number | null)[] = values.map((_, i) => (i + 1 < values.length ? i + 1 : null));
    const id = (i: number | null) => (i === null ? null : String(i));
    let previous: number | null = null;
    let current: number | null = values.length ? 0 : null;
    const view = (after?: number | null, turned = false) => {
      const nodes = values.map((value, i): ListItem => {
        const node: ListItem = { id: String(i), value, next: id(next[i] ?? null) };
        if (i === current) node.tone = 'here';
        else if (current === null || i < current) node.tone = 'lit';
        if (turned && i === current) node.arrowTone = 'here';
        return node;
      });
      const pointers = [
        { name: 'previous', at: id(previous) },
        { name: 'current', at: id(current) },
        ...(after === undefined ? [] : [{ name: 'after', at: id(after) }]),
      ];
      return [{ kind: 'list' as const, nodes, pointers }];
    };
    yield {
      at: 'start',
      say: 'Nothing has been turned yet, so previous is nothing.',
      view: view(),
    };
    while (current !== null) {
      const value = values[current] as number;
      const after: number | null = next[current] ?? null;
      yield {
        at: 'save',
        say:
          after === null
            ? 'There is no node after this one.'
            : `Remember ${values[after]}. Once the arrow turns, nothing else leads there.`,
        view: view(after),
      };
      next[current] = previous;
      yield {
        at: 'turn',
        say:
          previous === null
            ? `${value} was the first node, so it becomes the end.`
            : `Turn the arrow: ${value} now points back to ${values[previous]}.`,
        view: view(after, true),
        row: {
          current: value,
          after: after === null ? 'none' : (values[after] as number),
          'Now points to': previous === null ? 'none' : (values[previous] as number),
        },
      };
      previous = current;
      current = after;
      yield {
        at: 'step',
        say: current === null ? 'Step on. There is nothing left to visit.' : 'Step on by one node.',
        view: view(),
      };
    }
    yield {
      at: 'end',
      say:
        previous === null
          ? 'The list is empty.'
          : `previous is at ${values[previous]}, the new first node.`,
      view: view(),
    };
    return [...values].reverse();
  },
});
