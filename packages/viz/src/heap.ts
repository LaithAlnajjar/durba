import type { Tone, TreeItem, Value } from './views';

type Before<T> = (a: T, b: T) => boolean;

/** Adds an item to a heap kept in a plain array. `before` says which of two goes first. */
export function heapPush<T>(heap: T[], item: T, before: Before<T>): void {
  heap.push(item);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (!before(heap[i] as T, heap[parent] as T)) return;
    swap(heap, i, parent);
    i = parent;
  }
}

export function heapPop<T>(heap: T[], before: Before<T>): T | undefined {
  const top = heap[0];
  const last = heap.pop();
  if (last === undefined || heap.length === 0) return top;
  heap[0] = last;
  for (let i = 0; ; ) {
    const first = firstOfFamily(heap, i, before);
    if (first === i) return top;
    swap(heap, i, first);
    i = first;
  }
}

/** The position of the one that should be on top: the item at `i` or one of its children. */
export function firstOfFamily<T>(heap: T[], i: number, before: Before<T>): number {
  let first = i;
  for (const child of [2 * i + 1, 2 * i + 2]) {
    if (child < heap.length && before(heap[child] as T, heap[first] as T)) first = child;
  }
  return first;
}

export function swap<T>(items: T[], i: number, j: number): void {
  [items[i], items[j]] = [items[j] as T, items[i] as T];
}

/** The array drawn as the tree it stands for. */
export const drawHeap = (heap: Value[], tones: Record<number, Tone> = {}): TreeItem[] =>
  heap.map((value, i) => ({
    id: `h${i}`,
    value,
    parent: i === 0 ? undefined : `h${Math.floor((i - 1) / 2)}`,
    side: i === 0 ? undefined : i % 2 === 1 ? ('left' as const) : ('right' as const),
    tone: tones[i],
  }));
