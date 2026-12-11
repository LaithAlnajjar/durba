import { defineAlgorithm, type Step } from '../define';
import type { Tone, TreeItem } from '../views';

export const smallestInRange = defineAlgorithm<{ nums: number[]; left: number; right: number }>({
  title: 'Whole blocks where possible',
  python: `
def smallest_in(nums: list[int], left: int, right: int) -> int:
    tree = {}

    def build(node: int, start: int, end: int) -> None:
        if start == end:
            tree[node] = nums[start]
            return
        middle = (start + end) // 2
        build(2 * node, start, middle)
        build(2 * node + 1, middle + 1, end)
        tree[node] = min(tree[2 * node], tree[2 * node + 1])  # @build

    def query(node: int, start: int, end: int) -> float:
        if end < left or right < start:
            return float("inf")  # @outside
        if left <= start and end <= right:
            return tree[node]  # @inside
        middle = (start + end) // 2  # @split
        return min(query(2 * node, start, middle), query(2 * node + 1, middle + 1, end))

    build(1, 0, len(nums) - 1)
    return query(1, 0, len(nums) - 1)  # @end
`,
  typescript: `
function smallestIn(nums: number[], left: number, right: number): number {
  const tree: number[] = [];

  function build(node: number, start: number, end: number): void {
    if (start === end) {
      tree[node] = nums[start];
      return;
    }
    const middle = (start + end) >> 1;
    build(2 * node, start, middle);
    build(2 * node + 1, middle + 1, end);
    tree[node] = Math.min(tree[2 * node], tree[2 * node + 1]); // @build
  }

  function query(node: number, start: number, end: number): number {
    if (end < left || right < start) return Infinity; // @outside
    if (left <= start && end <= right) return tree[node]; // @inside
    const middle = (start + end) >> 1; // @split
    return Math.min(query(2 * node, start, middle), query(2 * node + 1, middle + 1, end));
  }

  build(1, 0, nums.length - 1);
  return query(1, 0, nums.length - 1); // @end
}
`,
  call: { python: 'smallest_in(nums, left, right)', typescript: 'smallestIn(nums, left, right)' },
  input: { nums: [5, 2, 7, 4, 6, 1], left: 1, right: 4 },
  alsoCheck: [
    { nums: [4], left: 0, right: 0 },
    { nums: [3, 1, 2], left: 2, right: 2 },
    { nums: [3, 1, 2, 5, 4], left: 0, right: 4 },
  ],
  refuse: ({ nums, left, right }) =>
    nums.length < 1 || nums.length > 8
      ? 'Use 1 to 8 numbers.'
      : ![left, right].every(Number.isInteger) || left < 0 || right >= nums.length || left > right
        ? 'Choose a range inside the list.'
        : undefined,
  legend: { here: 'Here', waiting: 'Split up', lit: 'Used', out: 'Outside', found: 'The answer' },
  *run({ nums, left, right }) {
    const values = new Map<number, number>();
    const items: TreeItem[] = [];
    const build = (node: number, start: number, end: number): number => {
      const item: TreeItem = {
        id: String(node),
        value: 0,
        parent: node === 1 ? undefined : String(node >> 1),
        side: node === 1 ? undefined : node % 2 ? 'right' : 'left',
        note: start === end ? String(start) : `${start}–${end}`,
      };
      items.push(item);
      const middle = (start + end) >> 1;
      const value =
        start === end
          ? (nums[start] as number)
          : Math.min(build(2 * node, start, middle), build(2 * node + 1, middle + 1, end));
      values.set(node, value);
      item.value = value;
      return value;
    };
    build(1, 0, nums.length - 1);
    const tones: Record<string, Tone> = {};
    const view = () => [
      {
        kind: 'row' as const,
        label: 'nums',
        values: nums,
        range: { from: left, to: right, label: 'asked for' },
      },
      {
        kind: 'tree' as const,
        label: 'the smallest of each block',
        nodes: items.map((item) => ({ ...item, tone: tones[item.id] })),
      },
    ];
    yield {
      at: 'build',
      say: 'Each node knows the smallest number of its block. A parent takes the smaller one of its children.',
      view: view(),
    };
    function* query(node: number, start: number, end: number): Generator<Step, number> {
      const name = start === end ? `position ${start}` : `${start} to ${end}`;
      if (end < left || right < start) {
        tones[node] = 'out';
        yield {
          at: 'outside',
          say: `The block for ${name} lies outside. Ignore it.`,
          view: view(),
        };
        return Number.POSITIVE_INFINITY;
      }
      const value = values.get(node) as number;
      if (left <= start && end <= right) {
        tones[node] = 'lit';
        yield {
          at: 'inside',
          say: `The block for ${name} lies completely inside. Its smallest is ${value}, so there's no need to go further down.`,
          view: view(),
        };
        return value;
      }
      tones[node] = 'here';
      yield {
        at: 'split',
        say: `Only a part of ${name} is asked for. Ask both children.`,
        view: view(),
      };
      tones[node] = 'waiting';
      const middle = (start + end) >> 1;
      const a = yield* query(2 * node, start, middle);
      const b = yield* query(2 * node + 1, middle + 1, end);
      return Math.min(a, b);
    }
    const answer = yield* query(1, 0, nums.length - 1);
    for (const [node, value] of values)
      if (tones[node] === 'lit' && value === answer) tones[node] = 'found';
    yield {
      at: 'end',
      say: `From ${left} to ${right}, the smallest number is ${answer}.`,
      view: view(),
    };
    return answer;
  },
});
