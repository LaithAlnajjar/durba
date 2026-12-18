import type { Diagram } from '../src/diagram';

/** For queues and operations. */
export const messages: Record<string, Diagram> = {
  'queue-basics': {
    kind: 'parts',
    label:
      'A user asks the app. The app saves the booking and puts a job in a queue. A worker takes it and sends the ticket.',
    parts: [
      { id: 'user', title: 'User', at: [0, 0], look: 'person' },
      { id: 'app', title: 'App', at: [1, 0] },
      { id: 'db', title: 'Database', at: [0, 1.1], look: 'store' },
      { id: 'queue', title: 'Queue', at: [1, 1.1], look: 'queue', here: true },
      { id: 'worker', title: 'Worker', at: [2, 1.1] },
      { id: 'mail', title: 'Mail', at: [2, 0] },
    ],
    links: [
      { from: 'user', to: 'app' },
      { from: 'app', to: 'db' },
      { from: 'app', to: 'queue' },
      { from: 'queue', to: 'worker', later: true },
      { from: 'worker', to: 'mail', later: true },
    ],
  },
  'three-timeouts': {
    kind: 'messages',
    label: 'The question got lost, or the work was still going on, or only the answer got lost.',
    actors: ['App', 'Payments'],
    steps: [
      { from: 'App', to: 'Payments', text: '1. charge', lost: true },
      { by: 'App', text: 'no answer' },
      { from: 'App', to: 'Payments', text: '2. charge' },
      { by: 'Payments', text: 'still working' },
      { by: 'App', text: 'no answer' },
      { from: 'App', to: 'Payments', text: '3. charge' },
      { by: 'Payments', text: 'charged!' },
      { from: 'Payments', to: 'App', text: 'done', answer: true, lost: true },
      { by: 'App', text: 'no answer' },
    ],
  },
  'idempotency-key': {
    kind: 'messages',
    label:
      'The client sends a payment with key 5f0c. The answer is lost. It sends the same key again and gets the same answer, without a second charge.',
    actors: ['Client', 'Server'],
    steps: [
      { by: 'Client', text: 'makes key 5f0c' },
      { from: 'Client', to: 'Server', text: 'pay, key 5f0c' },
      { by: 'Server', text: 'new key: charges' },
      { from: 'Server', to: 'Client', text: 'paid', answer: true, lost: true },
      { from: 'Client', to: 'Server', text: 'pay, key 5f0c' },
      { by: 'Server', text: 'known: no charge' },
      { from: 'Server', to: 'Client', text: 'paid', answer: true },
    ],
  },
  outbox: {
    kind: 'parts',
    label:
      'The app writes the booking and the outbox in one transaction. A relay reads the outbox and sends to the queue.',
    parts: [
      { id: 'app', title: 'App', at: [0, 0.6] },
      { id: 'bookings', title: 'bookings', at: [1, 0], look: 'store' },
      { id: 'outbox', title: 'outbox', at: [1, 1.2], look: 'store', here: true },
      { id: 'relay', title: 'Relay', at: [2, 1.2] },
      { id: 'queue', title: 'Queue', at: [2, 0], look: 'queue' },
    ],
    links: [
      { from: 'app', to: 'bookings' },
      { from: 'app', to: 'outbox' },
      { from: 'outbox', to: 'relay', later: true },
      { from: 'relay', to: 'queue', later: true },
    ],
  },
  cascade: {
    kind: 'parts',
    label:
      'Users ask the app. The app needs the database, payments and suggestions. Suggestions are slow, and the app fills up.',
    parts: [
      { id: 'users', title: 'Users', at: [1, 0], look: 'person' },
      { id: 'app', title: 'App', at: [1, 1], lines: ['full of waiting'], here: true },
      { id: 'pay', title: 'Payments', at: [0, 2.1], lines: ['fine'] },
      { id: 'db', title: 'Database', at: [1, 2.1], look: 'store', lines: ['fine'] },
      { id: 'also', title: 'Suggestions', at: [2, 2.1], lines: ['20 seconds'] },
    ],
    links: [
      { from: 'users', to: 'app' },
      { from: 'app', to: 'pay' },
      { from: 'app', to: 'db' },
      { from: 'app', to: 'also' },
    ],
  },
  'stream-pipeline': {
    kind: 'parts',
    label:
      'A stream worker reads from a partitioned event log, keeps windowed state with periodic checkpoints, and writes idempotently to an output store.',
    parts: [
      { id: 'log', title: 'Event log', at: [0, 0.5], look: 'queue', lines: ['partitioned'] },
      {
        id: 'worker',
        title: 'Stream worker',
        at: [1.05, 0.5],
        lines: ['windows + state'],
        here: true,
      },
      {
        id: 'sink',
        title: 'Output store',
        at: [2.1, 0.5],
        look: 'store',
        lines: ['idempotent sink'],
      },
      {
        id: 'ckpt',
        title: 'Checkpoints',
        at: [1.05, 1.75],
        look: 'store',
        lines: ['state + offsets'],
      },
    ],
    links: [
      { from: 'log', to: 'worker', text: 'events' },
      { from: 'worker', to: 'sink', text: 'upsert' },
      { from: 'worker', to: 'ckpt', text: 'snapshot', later: true },
    ],
  },
};
