import type { Diagram } from '../src/diagram';

/** Drawings for the worked designs. */
export const designs: Record<string, Diagram> = {
  'url-shortener': {
    kind: 'parts',
    label:
      'A browser asks the app. The app reads the cache, then the database. It notes visits in a queue, and a worker adds them up in the database.',
    parts: [
      { id: 'browser', title: 'Browser', at: [0, 0], look: 'person' },
      { id: 'app', title: 'App', at: [1, 0], lines: ['2 or more'], here: true },
      { id: 'cache', title: 'Cache', at: [0, 1.2], look: 'store', lines: ['code → URL'] },
      { id: 'db', title: 'Database', at: [1, 1.5], look: 'store', lines: ['links'] },
      { id: 'visits', title: 'Visits', at: [2, 0], look: 'queue' },
      { id: 'worker', title: 'Worker', at: [2, 1.5], lines: ['once a minute'] },
    ],
    links: [
      { from: 'browser', to: 'app' },
      { from: 'app', to: 'cache', text: 'first' },
      { from: 'app', to: 'db', text: 'if missing' },
      { from: 'app', to: 'visits', later: true },
      { from: 'visits', to: 'worker', later: true },
      { from: 'worker', to: 'db', later: true },
    ],
  },
};
