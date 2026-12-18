import type { Diagram } from '../src/diagram';

/** For the topics about designing classes. */
export const classes: Record<string, Diagram> = {
  'library-classes': {
    kind: 'parts',
    label: 'Lending has many loans. A loan has the ids of a copy and a member.',
    parts: [
      {
        id: 'lending',
        title: 'Lending',
        at: [0, 0],
        look: 'class',
        lines: ['borrow()', 'giveBack()', 'loansOf()'],
      },
      {
        id: 'loan',
        title: 'Loan',
        at: [1.5, 0],
        look: 'class',
        lines: ['copyId', 'memberId', 'dueAt', 'isLate()'],
      },
    ],
    links: [{ from: 'lending', to: 'loan', text: 'many' }],
  },
  'turn-the-arrow': {
    kind: 'parts',
    label:
      'Reminders point at Notify, which they define themselves. The mail adapter points at Notify too, and at the mail company.',
    parts: [
      { id: 'rules', title: 'Reminders', at: [0, 0], lines: ['the rules'], here: true },
      { id: 'port', title: 'Notify', at: [1.3, 0], lines: ['what they need'] },
      { id: 'adapter', title: 'Mail adapter', at: [1.3, 1.2], lines: ['the detail'] },
      { id: 'company', title: 'Mail company', at: [0, 1.2] },
    ],
    links: [
      { from: 'rules', to: 'port' },
      { from: 'adapter', to: 'port' },
      { from: 'adapter', to: 'company' },
    ],
  },
  'order-states': {
    kind: 'parts',
    label:
      'An open order can be paid or cancelled. A paid order can be shipped or cancelled. Shipped and cancelled are final.',
    parts: [
      { id: 'open', title: 'open', at: [0, 0], here: true },
      { id: 'paid', title: 'paid', at: [1.1, 0], lines: ['has paidAt'] },
      { id: 'shipped', title: 'shipped', at: [2.2, 0], lines: ['has tracking'] },
      { id: 'cancelled', title: 'cancelled', at: [0.55, 1.3] },
    ],
    links: [
      { from: 'open', to: 'paid', text: 'pay' },
      { from: 'paid', to: 'shipped', text: 'ship' },
      { from: 'open', to: 'cancelled', text: 'cancel', later: true },
      { from: 'paid', to: 'cancelled', text: 'cancel', later: true },
    ],
  },
  'decorator-stack': {
    kind: 'parts',
    label:
      'Logged wraps Retrying, which wraps Email. Every layer implements the same Sender interface.',
    parts: [
      { id: 'logged', title: 'Logged', at: [0, 0], look: 'class', lines: ['implements Sender'] },
      {
        id: 'retrying',
        title: 'Retrying',
        at: [1.15, 0],
        look: 'class',
        lines: ['implements Sender'],
      },
      {
        id: 'email',
        title: 'Email',
        at: [2.3, 0],
        look: 'class',
        lines: ['implements Sender'],
        here: true,
      },
    ],
    links: [
      { from: 'logged', to: 'retrying', text: 'wraps' },
      { from: 'retrying', to: 'email', text: 'wraps' },
    ],
  },
  'decide-and-do': {
    kind: 'parts',
    label:
      'The thin shell reads from the database and clock, passes plain values to the pure rules, and sends mail with the result.',
    parts: [
      { id: 'shell', title: 'Thin shell', at: [0, 0], lines: ['loads & sends'] },
      { id: 'core', title: 'Pure rules', at: [1.5, 0], lines: ['decides only'], here: true },
      { id: 'io', title: 'Clock, DB, mail', at: [0, 1.3], look: 'store' },
    ],
    links: [
      { from: 'shell', to: 'io', text: 'reads / writes' },
      { from: 'shell', to: 'core', text: 'values + now' },
    ],
  },
  'deadlock-order': {
    kind: 'parts',
    label:
      'Thread 1 holds Lock A and waits for Lock B. Thread 2 holds Lock B and waits for Lock A. Neither can move.',
    parts: [
      { id: 't1', title: 'Thread 1', at: [0, 0], here: true },
      { id: 'lockA', title: 'Lock A', at: [1.5, 0], look: 'store' },
      { id: 'lockB', title: 'Lock B', at: [0, 1.35], look: 'store' },
      { id: 't2', title: 'Thread 2', at: [1.5, 1.35], here: true },
    ],
    links: [
      { from: 't1', to: 'lockA', text: 'holds' },
      { from: 't1', to: 'lockB', text: 'waits', later: true },
      { from: 't2', to: 'lockB', text: 'holds' },
      { from: 't2', to: 'lockA', text: 'waits', later: true },
    ],
  },
};
