import { defineAlgorithm } from '../define';
import type { ListItem, MapView } from '../views';

type Operation = ['put', number, number] | ['get', number];

export const lruCache = defineAlgorithm<{ capacity: number; operations: Operation[] }>({
  title: 'A map to find it, a list to order it',
  python: `
class Entry:
    def __init__(self, key: int = 0, value: int = 0) -> None:
        self.key, self.value = key, value
        self.older = self.newer = self

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.entries: dict[int, Entry] = {}
        self.oldest, self.newest = Entry(), Entry()  # dummies at both ends
        self.oldest.newer, self.newest.older = self.newest, self.oldest

    def _unlink(self, entry: Entry) -> None:
        entry.older.newer, entry.newer.older = entry.newer, entry.older

    def _add_newest(self, entry: Entry) -> None:
        entry.older, entry.newer = self.newest.older, self.newest
        entry.older.newer = entry.newer.older = entry

    def get(self, key: int) -> int:
        if key not in self.entries:
            return -1  # @miss
        entry = self.entries[key]  # @hit
        self._unlink(entry)  # @hit
        self._add_newest(entry)  # @hit
        return entry.value  # @hit

    def put(self, key: int, value: int) -> None:
        if key in self.entries:
            self._unlink(self.entries[key])  # @replace
        entry = self.entries[key] = Entry(key, value)  # @add, replace
        self._add_newest(entry)  # @add, replace
        if len(self.entries) > self.capacity:
            last = self.oldest.newer  # @evict
            self._unlink(last)  # @evict
            del self.entries[last.key]  # @evict
`,
  typescript: `
class Entry {
  older: Entry = this;
  newer: Entry = this;
  key: number;
  value: number;
  constructor(key = 0, value = 0) {
    this.key = key;
    this.value = value;
  }
}

class LRUCache {
  private entries = new Map<number, Entry>();
  private oldest = new Entry(); // dummies at both ends
  private newest = new Entry();
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.oldest.newer = this.newest;
    this.newest.older = this.oldest;
  }

  private unlink(entry: Entry): void {
    entry.older.newer = entry.newer;
    entry.newer.older = entry.older;
  }

  private addNewest(entry: Entry): void {
    entry.older = this.newest.older;
    entry.newer = this.newest;
    entry.older.newer = entry;
    entry.newer.older = entry;
  }

  get(key: number): number {
    const entry = this.entries.get(key); // @miss, hit
    if (!entry) return -1; // @miss
    this.unlink(entry); // @hit
    this.addNewest(entry); // @hit
    return entry.value; // @hit
  }

  put(key: number, value: number): void {
    const before = this.entries.get(key);
    if (before) this.unlink(before); // @replace
    const entry = new Entry(key, value); // @add, replace
    this.entries.set(key, entry); // @add, replace
    this.addNewest(entry); // @add, replace
    if (this.entries.size > this.capacity) {
      const last = this.oldest.newer; // @evict
      this.unlink(last); // @evict
      this.entries.delete(last.key); // @evict
    }
  }
}
`,
  call: {
    python:
      '(lambda cache: [x for x in (getattr(cache, op[0])(*op[1:]) for op in operations) if x is not None])(LRUCache(capacity))',
    typescript:
      '((cache: any) => operations.map((op: any) => cache[op[0]](...op.slice(1))).filter((x: unknown) => x !== undefined))(new LRUCache(capacity))',
  },
  input: {
    capacity: 3,
    operations: [
      ['put', 1, 10],
      ['put', 2, 20],
      ['put', 3, 30],
      ['get', 1],
      ['put', 4, 40],
      ['get', 2],
      ['put', 3, 35],
    ],
  },
  alsoCheck: [
    {
      capacity: 1,
      operations: [
        ['put', 1, 1],
        ['put', 2, 2],
        ['get', 1],
        ['get', 2],
      ],
    },
    { capacity: 2, operations: [['get', 5]] },
  ],
  refuse: ({ capacity, operations }) => {
    if (capacity < 1 || capacity > 5) return 'Use a capacity from 1 to 5.';
    if (operations.length > 14) return 'Use up to fourteen operations.';
    return operations.every(
      (o) => (o[0] === 'put' && o.length === 3) || (o[0] === 'get' && o.length === 2),
    )
      ? undefined
      : 'Each operation is ["put", key, value] or ["get", key].';
  },
  legend: { here: 'Just used', out: 'Thrown out' },
  *run({ capacity, operations }) {
    let order: { key: number; value: number }[] = [];
    const answers: number[] = [];
    const view = (used?: number, evicted?: { key: number; value: number }) => {
      const shown = evicted ? [evicted, ...order] : order;
      const nodes = shown.map(({ key, value }, i): ListItem => {
        const node: ListItem = { id: String(key), value: `${key}:${value}` };
        const after = shown[i + 1];
        if (after && key !== evicted?.key) node.next = String(after.key);
        if (key === used) node.tone = 'here';
        if (key === evicted?.key) node.tone = 'out';
        return node;
      });
      const pointers = order.length
        ? [
            { name: 'oldest', at: String(order[0]?.key) },
            { name: 'newest', at: String(order.at(-1)?.key) },
          ]
        : [];
      const map: MapView = {
        kind: 'map',
        label: 'entries: the keys that lead to a node',
        entries: order.map((e): [number] => [e.key]).sort(([x], [y]) => x - y),
      };
      if (used !== undefined && order.some((e) => e.key === used)) map.here = used;
      return [
        map,
        { kind: 'list' as const, label: 'the list, key:value', nodes, pointers, twoWay: true },
      ];
    };
    const text = () => order.map((e) => e.key).join(', ');
    for (const [kind, key, value = 0] of operations) {
      const entry = order.find((e) => e.key === key);
      if (kind === 'get') {
        if (!entry) {
          answers.push(-1);
          yield {
            at: 'miss',
            say: `get ${key}: the map does not know it, so the answer is -1.`,
            view: view(),
            row: { Operation: `get ${key}`, Answer: -1, 'Oldest to newest': text() },
          };
          continue;
        }
        order = [...order.filter((e) => e !== entry), entry];
        answers.push(entry.value);
        yield {
          at: 'hit',
          say: `get ${key}: the map leads straight to it. The answer is ${entry.value}, and it moves to the newest end.`,
          view: view(key),
          row: { Operation: `get ${key}`, Answer: entry.value, 'Oldest to newest': text() },
        };
        continue;
      }
      order = [...order.filter((e) => e.key !== key), { key, value }];
      const evicted = order.length > capacity ? order[0] : undefined;
      if (evicted) {
        yield {
          at: 'add',
          say: `put ${key}: it joins at the newest end. That is one too many.`,
          view: view(key),
        };
        order = order.slice(1);
      }
      yield {
        at: evicted ? 'evict' : entry ? 'replace' : 'add',
        say: evicted
          ? `The oldest, ${evicted.key}, has not been used for the longest time. It has to go, from the list and the map.`
          : entry
            ? `put ${key}: it exists already. It gets the new value and moves to the newest end.`
            : `put ${key}: it joins at the newest end.`,
        view: view(key, evicted),
        row: { Operation: `put ${key} = ${value}`, Answer: '', 'Oldest to newest': text() },
      };
    }
    return answers;
  },
});
