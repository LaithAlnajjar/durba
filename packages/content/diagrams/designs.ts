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
  cards: {
    kind: 'parts',
    label: 'A deck has cards, and a hand has cards. The deck deals to the hand.',
    parts: [
      {
        id: 'deck',
        title: 'Deck',
        at: [0, 0],
        look: 'class',
        lines: ['left', 'shuffle()', 'deal(n)'],
      },
      {
        id: 'hand',
        title: 'Hand',
        at: [1.5, 0],
        look: 'class',
        lines: ['value', 'isBust', 'add(card)'],
      },
      { id: 'card', title: 'Card', at: [0.75, 1.5], look: 'class', lines: ['suit', 'rank'] },
    ],
    links: [
      { from: 'deck', to: 'card', text: '0–52' },
      { from: 'hand', to: 'card', text: 'many' },
    ],
  },
  'export-jobs': {
    kind: 'parts',
    label:
      'The browser asks the app, which writes a row. A worker takes the row, reads from a replica and writes the file to a file store.',
    parts: [
      { id: 'browser', title: 'Browser', at: [0, 0], look: 'person' },
      { id: 'app', title: 'App', at: [1, 0] },
      {
        id: 'jobs',
        title: 'exports',
        at: [1, 1.2],
        look: 'store',
        lines: ['one row per job'],
        here: true,
      },
      { id: 'worker', title: 'Worker', at: [2, 1.2], lines: ['several'] },
      { id: 'replica', title: 'Replica', at: [2, 2.4], look: 'store' },
      { id: 'files', title: 'File store', at: [2, 0], look: 'store', lines: ['7 days'] },
    ],
    links: [
      { from: 'browser', to: 'app' },
      { from: 'app', to: 'jobs' },
      { from: 'worker', to: 'jobs', later: true },
      { from: 'worker', to: 'replica', later: true },
      { from: 'worker', to: 'files', later: true },
    ],
  },
  'parking-lot': {
    kind: 'parts',
    label:
      'The parking lot has spaces and tickets, and asks the pricing. A ticket points at one space.',
    parts: [
      {
        id: 'lot',
        title: 'ParkingLot',
        at: [0, 0],
        look: 'class',
        lines: ['enter()', 'leave()'],
        here: true,
      },
      {
        id: 'ticket',
        title: 'Ticket',
        at: [1.55, 0],
        look: 'class',
        lines: ['plate, size', 'space', 'since'],
      },
      { id: 'pricing', title: 'Pricing', at: [0, 1.4], lines: ['a function'] },
      { id: 'space', title: 'Space', at: [1.55, 1.4], look: 'class', lines: ['id', 'size'] },
    ],
    links: [
      { from: 'lot', to: 'ticket', text: 'many' },
      { from: 'lot', to: 'pricing' },
      { from: 'ticket', to: 'space', text: 'one' },
    ],
  },
  emails: {
    kind: 'parts',
    label:
      'Services ask the email app. It saves and puts messages in an urgent or a bulk queue. Workers take the urgent ones first, check the shared limit and call the provider.',
    parts: [
      { id: 'services', title: 'Services', at: [0, 0], look: 'person' },
      { id: 'app', title: 'Email app', at: [1, 0] },
      { id: 'db', title: 'emails', at: [2, 0], look: 'store' },
      { id: 'urgent', title: 'Urgent', at: [0.4, 1.1], look: 'queue' },
      { id: 'bulk', title: 'Bulk', at: [1.6, 1.1], look: 'queue' },
      { id: 'workers', title: 'Workers', at: [1, 2.2], here: true },
      { id: 'limit', title: 'Limit', at: [0, 2.2], look: 'store', lines: ['500 a second'] },
      { id: 'provider', title: 'Provider', at: [2, 2.2] },
    ],
    links: [
      { from: 'services', to: 'app' },
      { from: 'app', to: 'db' },
      { from: 'app', to: 'urgent', later: true },
      { from: 'app', to: 'bulk', later: true },
      { from: 'urgent', to: 'workers', text: 'first', later: true },
      { from: 'bulk', to: 'workers', later: true },
      { from: 'workers', to: 'limit' },
      { from: 'workers', to: 'provider' },
    ],
  },
  'rate-limiter': {
    kind: 'parts',
    label:
      'Clients reach one of fifty API servers. Each request first asks one of four count stores, chosen by customer, and then does the real work.',
    parts: [
      { id: 'clients', title: 'Clients', at: [0, 0.6], look: 'person' },
      { id: 'api', title: 'API server', at: [1, 0.6], lines: ['50 of them'], here: true },
      { id: 'counts', title: 'Counts', at: [2.1, 0], look: 'store', lines: ['4, by customer'] },
      { id: 'work', title: 'The real work', at: [2.1, 1.2] },
    ],
    links: [
      { from: 'clients', to: 'api' },
      { from: 'api', to: 'counts', text: '1.' },
      { from: 'api', to: 'work', text: '2.' },
    ],
  },
};
