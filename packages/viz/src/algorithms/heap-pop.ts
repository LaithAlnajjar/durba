import { defineAlgorithm } from '../define';
import { drawHeap, firstOfFamily, swap } from '../heap';
import type { Tone } from '../views';
import { isHeap } from './heap-push';

export const heapPop = defineAlgorithm<{ heap: number[] }>({
  title: 'Take the top, then let the last one sink',
  python: `
def pop(heap: list[int]) -> list:
    top = heap[0]  # @take
    last = heap.pop()  # @take
    if heap:
        heap[0] = last  # @move
        i = 0
        while True:
            smallest = i
            for child in (2 * i + 1, 2 * i + 2):
                if child < len(heap) and heap[child] < heap[smallest]:
                    smallest = child
            if smallest == i:
                break  # @stop
            heap[i], heap[smallest] = heap[smallest], heap[i]  # @swap
            i = smallest  # @swap
    return [top, heap]
`,
  typescript: `
function pop(heap: number[]): [number, number[]] {
  const top = heap[0]; // @take
  const last = heap.pop()!; // @take
  if (heap.length > 0) {
    heap[0] = last; // @move
    for (let i = 0; ; ) {
      let smallest = i;
      for (const child of [2 * i + 1, 2 * i + 2]) {
        if (child < heap.length && heap[child] < heap[smallest]) smallest = child;
      }
      if (smallest === i) break; // @stop
      [heap[i], heap[smallest]] = [heap[smallest], heap[i]]; // @swap
      i = smallest; // @swap
    }
  }
  return [top, heap];
}
`,
  call: { python: 'pop(heap)', typescript: 'pop(heap)' },
  input: { heap: [1, 5, 2, 9, 7, 8, 4] },
  alsoCheck: [{ heap: [3] }, { heap: [1, 2] }, { heap: [1, 1, 1] }, { heap: [1, 2, 8, 3, 4, 9] }],
  refuse: ({ heap }) =>
    heap.length === 0 || heap.length > 14
      ? 'Use 1 to 14 numbers.'
      : isHeap(heap)
        ? undefined
        : 'This is not a heap: each number must be at most as large as the two below it.',
  legend: {
    here: 'Sinking',
    waiting: 'The smaller child',
    found: 'Taken out',
    out: 'Moves to the top',
  },
  *run({ heap }) {
    const top = heap[0] as number;
    const view = (tones: Record<number, Tone>) => [
      { kind: 'tree' as const, label: 'as a tree', nodes: drawHeap(heap, tones) },
      { kind: 'row' as const, label: 'heap, as it is stored', values: [...heap], tones },
    ];
    const end = heap.length - 1;
    yield {
      at: 'take',
      say:
        end === 0
          ? `${top} is the only one. Take it, and the heap is empty.`
          : `${top} is the smallest. Taking it leaves a gap on top, and the last one, ${heap[end]}, will fill it.`,
      view: view(end === 0 ? { 0: 'found' } : { [end]: 'out', 0: 'found' }),
    };
    const last = heap.pop() as number;
    if (heap.length === 0) return [top, heap];
    heap[0] = last;
    yield {
      at: 'move',
      say: `${last} is on top now. It's probably too large for that place.`,
      view: view({ 0: 'here' }),
    };
    for (let i = 0; ; ) {
      const smallest = firstOfFamily(heap, i, (a, b) => a < b);
      if (smallest === i) {
        yield {
          at: 'stop',
          say:
            2 * i + 1 < heap.length
              ? `Nothing below ${last} is smaller. Stop.`
              : `Nothing is below ${last}. Stop.`,
          view: view({ [i]: 'here' }),
        };
        return [top, heap];
      }
      const up = heap[smallest] as number;
      swap(heap, i, smallest);
      yield {
        at: 'swap',
        say: `${up} is the smaller of the two below, and smaller than ${last}. It moves up, and ${last} moves down.`,
        view: view({ [smallest]: 'here', [i]: 'waiting' }),
        row: { From: i, To: smallest, 'Moved up': up },
      };
      i = smallest;
    }
  },
});
