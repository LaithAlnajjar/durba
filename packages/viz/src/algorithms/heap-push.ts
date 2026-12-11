import { defineAlgorithm } from '../define';
import { drawHeap, swap } from '../heap';
import type { Tone } from '../views';

/** Whether every item is at most as large as its children. */
export const isHeap = (heap: number[]) =>
  heap.every((value, i) => i === 0 || (heap[Math.floor((i - 1) / 2)] as number) <= value);

export const heapPush = defineAlgorithm<{ heap: number[]; value: number }>({
  title: 'Add at the end, then climb',
  python: `
def push(heap: list[int], value: int) -> list[int]:
    heap.append(value)  # @add
    i = len(heap) - 1  # @add
    while i > 0:
        parent = (i - 1) // 2
        if heap[parent] <= heap[i]:
            break  # @stop
        heap[parent], heap[i] = heap[i], heap[parent]  # @swap
        i = parent  # @swap
    return heap  # @top
`,
  typescript: `
function push(heap: number[], value: number): number[] {
  heap.push(value); // @add
  let i = heap.length - 1; // @add
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent] <= heap[i]) break; // @stop
    [heap[parent], heap[i]] = [heap[i], heap[parent]]; // @swap
    i = parent; // @swap
  }
  return heap; // @top
}
`,
  call: { python: 'push(heap, value)', typescript: 'push(heap, value)' },
  input: { heap: [2, 5, 4, 9, 7, 8], value: 1 },
  alsoCheck: [
    { heap: [], value: 3 },
    { heap: [1, 2, 3], value: 4 },
    { heap: [3, 5, 4, 9], value: 4 },
  ],
  refuse: ({ heap }) =>
    heap.length > 14
      ? 'Use up to 14 numbers.'
      : isHeap(heap)
        ? undefined
        : 'This is not a heap: each number must be at most as large as the two below it.',
  legend: { here: 'The new value', waiting: 'Its parent' },
  *run({ heap, value }) {
    const view = (tones: Record<number, Tone>) => [
      { kind: 'tree' as const, label: 'as a tree', nodes: drawHeap(heap, tones) },
      { kind: 'row' as const, label: 'heap, as it is stored', values: [...heap], tones },
    ];
    heap.push(value);
    let i = heap.length - 1;
    yield {
      at: 'add',
      say: `Put ${value} in the next free place, position ${i}.`,
      view: view({ [i]: 'here' }),
    };
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      const above = heap[parent] as number;
      if (above <= value) {
        yield {
          at: 'stop',
          say: `Its parent at position ${parent} is ${above}, which is not larger than ${value}. The rule holds, so stop.`,
          view: view({ [i]: 'here', [parent]: 'waiting' }),
        };
        return heap;
      }
      swap(heap, i, parent);
      yield {
        at: 'swap',
        say: `${above} above it was larger, so the two changed places. ${value} is at position ${parent} now.`,
        view: view({ [parent]: 'here', [i]: 'waiting' }),
        row: { From: i, To: parent, 'Moved down': above },
      };
      i = parent;
    }
    yield {
      at: 'top',
      say: `${value} has reached the top. Nothing is smaller.`,
      view: view({ 0: 'here' }),
    };
    return heap;
  },
});
