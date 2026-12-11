import type { Diagram } from '../src/diagram';

/** For scaling and caching. */
export const growth: Record<string, Diagram> = {
  replicas: {
    kind: 'parts',
    label:
      'The app writes to the primary and reads from two replicas. The primary sends its changes to both.',
    parts: [
      { id: 'app', title: 'App', at: [1, 0] },
      {
        id: 'primary',
        title: 'Primary',
        at: [1, 1.3],
        look: 'store',
        lines: ['all writes'],
        here: true,
      },
      { id: 'r1', title: 'Replica', at: [0, 1.3], look: 'store', lines: ['reads'] },
      { id: 'r2', title: 'Replica', at: [2, 1.3], look: 'store', lines: ['reads'] },
    ],
    links: [
      { from: 'app', to: 'primary', text: 'write' },
      { from: 'app', to: 'r1', text: 'read' },
      { from: 'app', to: 'r2', text: 'read' },
      { from: 'primary', to: 'r1', later: true },
      { from: 'primary', to: 'r2', later: true },
    ],
  },
  shards: {
    kind: 'parts',
    label: 'A key is hashed to one of a thousand pieces. A table says which machine has the piece.',
    parts: [
      { id: 'key', title: 'event 42', at: [0, 0.75], look: 'person' },
      {
        id: 'table',
        title: 'Who has what',
        at: [1.1, 0.75],
        lines: ['0–332: A', '333–665: B', '666–999: C'],
        here: true,
      },
      { id: 'a', title: 'A', at: [2.15, 0], look: 'store' },
      { id: 'b', title: 'B', at: [2.15, 0.75], look: 'store' },
      { id: 'c', title: 'C', at: [2.15, 1.5], look: 'store' },
    ],
    links: [
      { from: 'key', to: 'table', text: '417' },
      { from: 'table', to: 'b' },
      { from: 'table', to: 'a', later: true },
      { from: 'table', to: 'c', later: true },
    ],
  },
  'stale-fill': {
    kind: 'messages',
    label:
      'Ben reads the old value, Anna changes it and clears the cache, then Ben stores the old value in the cache.',
    actors: ['Ben', 'Cache', 'Anna'],
    steps: [
      { from: 'Ben', to: 'Cache', text: 'event 42?' },
      { from: 'Cache', to: 'Ben', text: 'nothing', answer: true },
      { by: 'Ben', text: 'reads 8 pm in the database' },
      { by: 'Anna', text: 'writes 7 pm in the database' },
      { from: 'Anna', to: 'Cache', text: 'delete it' },
      { from: 'Ben', to: 'Cache', text: 'keep 8 pm' },
      { by: 'Cache', text: '8 pm, until the TTL ends' },
    ],
  },
  'feed-fan-out': {
    kind: 'parts',
    label:
      'Anna posts a photo. The app saves it. Later a worker puts its id into the list of each follower.',
    parts: [
      { id: 'anna', title: 'Anna', at: [0, 0], look: 'person' },
      { id: 'app', title: 'App', at: [1.05, 0] },
      { id: 'posts', title: 'Posts', at: [2.1, 0], look: 'store' },
      { id: 'worker', title: 'Worker', at: [1.05, 1.2], here: true },
      { id: 'ben', title: 'Ben’s list', at: [0, 2.4], look: 'store' },
      { id: 'cem', title: 'Cem’s list', at: [1.05, 2.4], look: 'store' },
      { id: 'dina', title: 'Dina’s list', at: [2.1, 2.4], look: 'store' },
    ],
    links: [
      { from: 'anna', to: 'app' },
      { from: 'app', to: 'posts' },
      { from: 'app', to: 'worker', later: true },
      { from: 'worker', to: 'ben', later: true },
      { from: 'worker', to: 'cem', later: true },
      { from: 'worker', to: 'dina', later: true },
    ],
  },
};
