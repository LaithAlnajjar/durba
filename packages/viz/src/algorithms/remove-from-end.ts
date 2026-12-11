import { defineAlgorithm } from '../define';
import type { ListItem } from '../views';

export const removeFromEnd = defineAlgorithm<{ values: number[]; n: number }>({
  title: 'Two pointers with a fixed gap',
  python: `
def remove_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)  # @start
    ahead = behind = dummy  # @start
    for _ in range(n):
        ahead = ahead.next  # @gap
    while ahead.next:
        ahead = ahead.next  # @walk
        behind = behind.next  # @walk
    behind.next = behind.next.next  # @remove
    return dummy.next  # @end
`,
  typescript: `
function removeFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head); // @start
  let [ahead, behind] = [dummy, dummy]; // @start
  for (let i = 0; i < n; i++) ahead = ahead.next!; // @gap
  while (ahead.next) {
    ahead = ahead.next; // @walk
    behind = behind.next!; // @walk
  }
  behind.next = behind.next!.next; // @remove
  return dummy.next; // @end
}
`,
  call: {
    python: 'list_to_array(remove_from_end(list_from(values), n))',
    typescript: 'listToArray(removeFromEnd(listFrom(values), n))',
  },
  input: { values: [4, 8, 2, 9, 6], n: 2 },
  alsoCheck: [
    { values: [1], n: 1 },
    { values: [1, 2], n: 2 },
    { values: [1, 2, 3], n: 1 },
  ],
  refuse: ({ values, n }) =>
    values.length < 1 || values.length > 7 || n < 1 || n > values.length
      ? 'Use one to seven values, and an n no larger than their count.'
      : undefined,
  legend: { here: 'The two pointers', waiting: 'The dummy', out: 'Removed' },
  *run({ values, n }) {
    let ahead = 0;
    let behind = 0;
    let removed = -1;
    const view = () => {
      const nodes = ['dummy', ...values].map((value, i, all): ListItem => {
        let next: number | null = i + 1 < all.length ? i + 1 : null;
        if (next === removed && next !== null) next = removed + 1 < all.length ? removed + 1 : null;
        const node: ListItem = {
          id: String(i),
          value: i === 0 ? null : value,
          next: next === null ? null : String(next),
        };
        if (i === 0) node.tone = 'waiting';
        if (i === ahead || i === behind) node.tone = 'here';
        if (i === removed) node.tone = 'out';
        if (removed >= 0 && i === behind) node.arrowTone = 'here';
        return node;
      });
      return [
        {
          kind: 'list' as const,
          nodes,
          pointers: [
            { name: 'dummy', at: '0' },
            { name: 'behind', at: String(behind) },
            { name: 'ahead', at: String(ahead) },
          ],
        },
      ];
    };
    const row = (step: string) => ({
      Step: step,
      behind: behind ? (values[behind - 1] as number) : 'dummy',
      ahead: ahead ? (values[ahead - 1] as number) : 'dummy',
    });
    yield {
      at: 'start',
      say: 'Put a dummy in front. Both pointers start there.',
      view: view(),
      row: row('start'),
    };
    for (let i = 0; i < n; i++) {
      ahead++;
      yield {
        at: 'gap',
        say: `Move ahead on alone. The gap is ${i + 1}${i + 1 === n ? ', as wide as we need it' : ''}.`,
        view: view(),
        row: row('open the gap'),
      };
    }
    while (ahead < values.length) {
      ahead++;
      behind++;
      yield {
        at: 'walk',
        say: `Move both. The gap stays ${n}.`,
        view: view(),
        row: row('move both'),
      };
    }
    removed = behind + 1;
    yield {
      at: 'remove',
      say: `ahead is on the last node, so behind stands just before the one to remove. Its arrow skips ${values[removed - 1]}.`,
      view: view(),
      row: row(`remove ${values[removed - 1]}`),
    };
    yield { at: 'end', say: 'The list begins after the dummy.', view: view() };
    return values.filter((_, i) => i !== removed - 1);
  },
});
