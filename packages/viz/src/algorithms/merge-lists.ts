import { defineAlgorithm } from '../define';
import type { ListItem } from '../views';

export const mergeLists = defineAlgorithm<{ a: number[]; b: number[] }>({
  title: 'Join two lists by moving arrows',
  python: `
def merge(a: ListNode | None, b: ListNode | None) -> ListNode | None:
    dummy = tail = ListNode()  # @start
    while a and b:
        if a.val <= b.val:
            tail.next = a  # @a
            a = a.next  # @a
        else:
            tail.next = b  # @b
            b = b.next  # @b
        tail = tail.next  # @a, b
    tail.next = a or b  # @rest
    return dummy.next  # @end
`,
  typescript: `
function merge(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode(); // @start
  let tail = dummy; // @start
  while (a && b) {
    if (a.val <= b.val) {
      tail.next = a; // @a
      a = a.next; // @a
    } else {
      tail.next = b; // @b
      b = b.next; // @b
    }
    tail = tail.next; // @a, b
  }
  tail.next = a ?? b; // @rest
  return dummy.next; // @end
}
`,
  call: {
    python: 'list_to_array(merge(list_from(a), list_from(b)))',
    typescript: 'listToArray(merge(listFrom(a), listFrom(b)))',
  },
  input: { a: [1, 4, 7], b: [2, 3, 8, 9] },
  alsoCheck: [
    { a: [], b: [] },
    { a: [], b: [1] },
    { a: [2, 2], b: [2] },
    { a: [5, 6], b: [1, 2] },
  ],
  refuse: ({ a, b }) => {
    const sorted = (l: number[]) => l.every((n, i) => i === 0 || (l[i - 1] as number) <= n);
    if (a.length > 6 || b.length > 6) return 'Use up to six values in each list.';
    return sorted(a) && sorted(b) ? undefined : 'Both lists must be sorted, smallest first.';
  },
  legend: { here: 'The two in front', lit: 'Already joined', waiting: 'The dummy' },
  *run({ a, b }) {
    const next = new Map<string, string | null>([['dummy', null]]);
    for (const i of a.keys()) next.set(`a${i}`, i + 1 < a.length ? `a${i + 1}` : null);
    for (const i of b.keys()) next.set(`b${i}`, i + 1 < b.length ? `b${i + 1}` : null);
    let [i, j, tail] = [0, 0, 'dummy'];
    const done = new Set<string>();
    const result: number[] = [];
    const view = (changed?: string, over = false) => {
      const item = (id: string, value: number | null, line: number): ListItem => {
        const node: ListItem = { id, value, line, next: next.get(id) ?? null };
        if (id === 'dummy') {
          node.tone = 'waiting';
          if (next.get(id) === null) delete node.next;
        } else if (over || done.has(id)) node.tone = 'lit';
        else if (id === `a${i}` || id === `b${j}`) node.tone = 'here';
        if (id === changed) node.arrowTone = 'here';
        return node;
      };
      return [
        {
          kind: 'list' as const,
          nodes: [
            item('dummy', null, 0),
            ...a.map((v, k) => item(`a${k}`, v, 0)),
            ...b.map((v, k) => item(`b${k}`, v, 1)),
          ],
          pointers: [
            { name: 'tail', at: tail },
            { name: 'a', at: i < a.length ? `a${i}` : null },
            { name: 'b', at: j < b.length ? `b${j}` : null },
          ],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Start with a dummy. The tail is the last node of the joined list.',
      view: view(),
    };
    while (i < a.length && j < b.length) {
      const [x, y] = [a[i] as number, b[j] as number];
      const fromA = x <= y;
      const taken = fromA ? `a${i}` : `b${j}`;
      const before = tail;
      next.set(tail, taken);
      done.add(taken);
      result.push(fromA ? x : y);
      if (fromA) i++;
      else j++;
      tail = taken;
      yield {
        at: fromA ? 'a' : 'b',
        say: `${x} or ${y}? ${x === y ? `Equal, so take the one from a` : `${fromA ? x : y} is smaller`}. Point the tail at it and step on.`,
        view: view(before),
        row: { 'Front of a': x, 'Front of b': y, Taken: fromA ? x : y, Joined: result.join(', ') },
      };
    }
    const rest = i < a.length ? `a${i}` : j < b.length ? `b${j}` : null;
    next.set(tail, rest);
    result.push(...a.slice(i), ...b.slice(j));
    yield {
      at: 'rest',
      say: rest
        ? 'One list is empty. The rest of the other is in order already, so one arrow joins all of it.'
        : 'Both lists are empty.',
      view: view(tail),
    };
    yield {
      at: 'end',
      say: 'Follow the arrows from the dummy: everything is in order.',
      view: view(undefined, true),
    };
    return result;
  },
});
