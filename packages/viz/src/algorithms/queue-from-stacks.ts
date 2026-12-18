import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

type Operation = ['push', number] | ['peek'] | ['pop'];

export const queueFromStacks = defineAlgorithm<{ operations: Operation[] }>({
  title: 'Pour inbox into outbox only when outbox runs dry',
  python: `
class QueueFromStacks:
    def __init__(self) -> None:
        self.inbox: list[int] = []
        self.outbox: list[int] = []

    def push(self, value: int) -> None:
        self.inbox.append(value)  # @push

    def peek(self) -> int:
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())  # @pour
        return self.outbox[-1]  # @peek

    def pop(self) -> int:
        value = self.peek()
        self.outbox.pop()  # @pop
        return value
`,
  typescript: `
class QueueFromStacks {
  private inbox: number[] = [];
  private outbox: number[] = [];

  push(value: number): void {
    this.inbox.push(value); // @push
  }

  peek(): number {
    if (this.outbox.length === 0) {
      while (this.inbox.length > 0) this.outbox.push(this.inbox.pop()!); // @pour
    }
    return this.outbox.at(-1)!; // @peek
  }

  pop(): number {
    const value = this.peek();
    this.outbox.pop(); // @pop
    return value;
  }
}
`,
  call: {
    python:
      '(lambda q: [x for x in (getattr(q, op[0])(*op[1:]) for op in operations) if x is not None])(QueueFromStacks())',
    typescript:
      '((q: any) => operations.map((op: any) => q[op[0]](...op.slice(1))).filter((x: unknown) => x !== undefined))(new QueueFromStacks())',
  },
  input: {
    operations: [
      ['push', 1],
      ['push', 2],
      ['push', 3],
      ['pop'],
      ['push', 4],
      ['peek'],
      ['pop'],
      ['pop'],
      ['pop'],
    ],
  },
  alsoCheck: [
    { operations: [['push', 1], ['pop']] },
    {
      operations: [['push', 1], ['push', 2], ['peek'], ['pop'], ['push', 3], ['pop'], ['pop']],
    },
    {
      operations: [['push', 5], ['push', 6], ['peek'], ['peek']],
    },
  ],
  refuse: ({ operations }) => {
    if (operations.length < 1 || operations.length > 12) {
      return 'Use 1 to 12 operations.';
    }
    let size = 0;
    for (const op of operations) {
      if (op[0] === 'push' && op.length === 2 && Number.isInteger(op[1])) {
        size++;
      } else if ((op[0] === 'peek' || op[0] === 'pop') && op.length === 1) {
        if (size === 0) return 'Cannot peek or pop when the queue is empty.';
        if (op[0] === 'pop') size--;
      } else {
        return 'Each operation is ["push", number], ["peek"], or ["pop"].';
      }
    }
    return undefined;
  },
  legend: { here: 'Just moved', found: 'Front of the queue' },
  *run({ operations }) {
    const inbox: number[] = [];
    const outbox: number[] = [];
    const answers: number[] = [];

    const view = (
      inboxTones: Record<number, Tone> = {},
      outboxTones: Record<number, Tone> = {},
    ) => [
      {
        kind: 'stack' as const,
        label: 'inbox (new arrivals)',
        items: [...inbox],
        tones: inboxTones,
      },
      {
        kind: 'stack' as const,
        label: 'outbox (ready to serve)',
        items: [...outbox],
        tones: outboxTones,
      },
      { kind: 'row' as const, label: 'returned values', values: [...answers], noIndex: true },
    ];

    const fmt = (arr: number[]) => (arr.length > 0 ? arr.join(', ') : 'empty');

    for (const op of operations) {
      if (op[0] === 'push') {
        const value = op[1];
        inbox.push(value);
        yield {
          at: 'push',
          say: `push ${value}: drop it onto inbox. Outbox is untouched.`,
          view: view({ [inbox.length - 1]: 'here' }, {}),
          row: { Operation: `push ${value}`, inbox: fmt(inbox), outbox: fmt(outbox), Returned: '' },
        };
        continue;
      }

      if (outbox.length === 0) {
        while (inbox.length > 0) {
          const moved = inbox.pop() as number;
          outbox.push(moved);
          yield {
            at: 'pour',
            say: `outbox is empty, so pour ${moved} from inbox onto outbox — reversing the order.`,
            view: view({}, { [outbox.length - 1]: 'here' }),
          };
        }
      }

      const front = outbox.at(-1) as number;
      if (op[0] === 'peek') {
        answers.push(front);
        yield {
          at: 'peek',
          say: `peek: the oldest item, ${front}, sits right on top of outbox.`,
          view: view({}, { [outbox.length - 1]: 'found' }),
          row: { Operation: 'peek', inbox: fmt(inbox), outbox: fmt(outbox), Returned: front },
        };
      } else {
        outbox.pop();
        answers.push(front);
        yield {
          at: 'pop',
          say: `pop: serve ${front} straight off the top of outbox.`,
          view: view({}, outbox.length > 0 ? { [outbox.length - 1]: 'found' } : {}),
          row: { Operation: 'pop', inbox: fmt(inbox), outbox: fmt(outbox), Returned: front },
        };
      }
    }

    return answers;
  },
});
