import { defineAlgorithm, type Step } from '../define';
import type { TreeItem } from '../views';

export const mergeSort = defineAlgorithm<{ nums: number[] }>({
  title: 'Split down to single items, merge on the way up',
  python: `
def merge_sort(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums  # @base
    middle = len(nums) // 2
    left = merge_sort(nums[:middle])  # @left
    right = merge_sort(nums[middle:])  # @right
    return merge(left, right)  # @merge

def merge(left: list[int], right: list[int]) -> list[int]:
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    return merged + left[i:] + right[j:]
`,
  typescript: `
function mergeSort(nums: number[]): number[] {
  if (nums.length <= 1) return nums; // @base
  const middle = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, middle)); // @left
  const right = mergeSort(nums.slice(middle)); // @right
  return merge(left, right); // @merge
}

function merge(left: number[], right: number[]): number[] {
  const merged: number[] = [];
  let [i, j] = [0, 0];
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  return [...merged, ...left.slice(i), ...right.slice(j)];
}
`,
  call: { python: 'merge_sort(nums)', typescript: 'mergeSort(nums)' },
  input: { nums: [6, 2, 9, 4, 7] },
  alsoCheck: [{ nums: [] }, { nums: [1] }, { nums: [3, 3, 1] }, { nums: [8, 7, 6, 5, 4, 3, 2, 1] }],
  refuse: ({ nums }) => (nums.length > 8 ? 'Use up to eight numbers.' : undefined),
  legend: { here: 'Running now', waiting: 'Waiting for its halves', lit: 'Sorted' },
  *run({ nums }) {
    const nodes = plan(nums);
    const view = () => [{ kind: 'tree' as const, label: 'calls', nodes }];

    function* sort(id: string, items: number[]): Generator<Step, number[]> {
      const node = nodes.find((n) => n.id === id) as TreeItem;
      node.hidden = false;
      node.tone = 'here';
      if (items.length <= 1) {
        yield {
          at: 'base',
          say: items.length
            ? `A single ${items[0]} is already sorted.`
            : 'An empty list is already sorted.',
          view: view(),
        };
        node.tone = 'lit';
        return items;
      }
      const middle = Math.floor(items.length / 2);
      yield {
        at: 'left',
        say: `Sort ${text(items)}: first the left half, ${text(items.slice(0, middle))}.`,
        view: view(),
      };
      node.tone = 'waiting';
      const left = yield* sort(`${id}l`, items.slice(0, middle));
      node.tone = 'here';
      yield {
        at: 'right',
        say: `The left half is sorted. Now the right half, ${text(items.slice(middle))}.`,
        view: view(),
      };
      node.tone = 'waiting';
      const right = yield* sort(`${id}r`, items.slice(middle));
      const sorted = [...left, ...right].sort((a, b) => a - b);
      node.tone = 'lit';
      node.value = text(sorted);
      yield {
        at: 'merge',
        say: `Both halves are sorted. Merge ${text(left)} and ${text(right)} into ${text(sorted)}.`,
        view: view(),
        row: { Left: text(left), Right: text(right), Merged: text(sorted) },
      };
      return sorted;
    }

    return yield* sort('all', nums);
  },
});

const text = (items: number[]) => items.join(' ') || 'nothing';

/** Every call in the order it will happen, hidden until it does. */
function plan(items: number[], id = 'all', parent?: string): TreeItem[] {
  const node: TreeItem = { id, value: text(items), parent, hidden: true };
  if (items.length <= 1) return [node];
  const middle = Math.floor(items.length / 2);
  return [
    node,
    ...plan(items.slice(0, middle), `${id}l`, id),
    ...plan(items.slice(middle), `${id}r`, id),
  ];
}
