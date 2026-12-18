import type { Diagram } from '../src/diagram';

export const dataDrawings: Record<string, Diagram> = {
  'booking-tables': {
    kind: 'parts',
    label: 'Four tables. A seat belongs to an event. A booking belongs to a seat and to a user.',
    parts: [
      {
        id: 'events',
        title: 'events',
        at: [0, 0],
        look: 'class',
        lines: ['id', 'title', 'city', 'starts_at'],
      },
      {
        id: 'seats',
        title: 'seats',
        at: [1.35, 0],
        look: 'class',
        lines: ['id', 'event_id', 'label', 'price_cents'],
      },
      { id: 'users', title: 'users', at: [0, 1.75], look: 'class', lines: ['id', 'name', 'email'] },
      {
        id: 'bookings',
        title: 'bookings',
        at: [1.35, 1.75],
        look: 'class',
        lines: ['seat_id', 'user_id', 'price_cents', 'booked_at'],
      },
    ],
    links: [
      { from: 'seats', to: 'events' },
      { from: 'bookings', to: 'seats' },
      { from: 'bookings', to: 'users' },
    ],
  },
  'lost-update': {
    kind: 'messages',
    label: 'Anna and Ben both read 10 tickets, and both write 9.',
    actors: ['Anna', 'Database', 'Ben'],
    steps: [
      { from: 'Anna', to: 'Database', text: 'how many?' },
      { from: 'Database', to: 'Anna', text: '10', answer: true },
      { from: 'Ben', to: 'Database', text: 'how many?' },
      { from: 'Database', to: 'Ben', text: '10', answer: true },
      { from: 'Anna', to: 'Database', text: 'now it’s 9' },
      { from: 'Ben', to: 'Database', text: 'now it’s 9' },
      { by: 'Database', text: '9, after two sales' },
    ],
  },
  'search-sync': {
    kind: 'parts',
    label:
      'The app writes to the primary database. An outbox or CDC stream updates the search index afterwards, and search queries ask the index.',
    parts: [
      { id: 'app', title: 'App', at: [0, 0.6] },
      { id: 'db', title: 'Primary DB', at: [1.05, 0], look: 'store', lines: ['the truth'] },
      {
        id: 'cdc',
        title: 'Outbox / CDC',
        at: [1.05, 1.25],
        look: 'queue',
        lines: ['change stream'],
        here: true,
      },
      {
        id: 'search',
        title: 'Search index',
        at: [2.1, 0.6],
        look: 'store',
        lines: ['inverted index'],
      },
    ],
    links: [
      { from: 'app', to: 'db', text: 'write' },
      { from: 'db', to: 'cdc', later: true },
      { from: 'cdc', to: 'search', later: true },
      { from: 'app', to: 'search', text: 'search' },
    ],
  },
};
