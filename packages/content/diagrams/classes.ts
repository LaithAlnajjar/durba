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
};
