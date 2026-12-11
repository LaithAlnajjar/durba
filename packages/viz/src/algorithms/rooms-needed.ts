import { defineAlgorithm } from '../define';
import type { View } from '../views';
import { refuseRanges, scaleOf } from './merge-intervals';

export const roomsNeeded = defineAlgorithm<{ meetings: number[][] }>({
  title: 'Walk through time and count',
  python: `
def rooms_needed(meetings: list[list[int]]) -> int:
    events = []
    for start, end in meetings:
        events.append((start, 1))  # @events
        events.append((end, -1))  # @events
    events.sort()  # at the same time, -1 comes before 1  # @sort

    running = most = 0
    for _, change in events:
        running += change  # @change
        most = max(most, running)  # @change
    return most  # @end
`,
  typescript: `
function roomsNeeded(meetings: number[][]): number {
  const events: [time: number, change: number][] = [];
  for (const [start, end] of meetings) {
    events.push([start, 1], [end, -1]); // @events
  }
  // At the same time, -1 comes before 1. // @sort
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]); // @sort

  let running = 0;
  let most = 0;
  for (const [, change] of events) {
    running += change; // @change
    most = Math.max(most, running); // @change
  }
  return most; // @end
}
`,
  call: { python: 'rooms_needed(meetings)', typescript: 'roomsNeeded(meetings)' },
  input: {
    meetings: [
      [1, 5],
      [2, 4],
      [3, 8],
      [5, 9],
    ],
  },
  alsoCheck: [
    { meetings: [] },
    {
      meetings: [
        [1, 3],
        [3, 5],
      ],
    },
    {
      meetings: [
        [1, 9],
        [2, 8],
        [3, 7],
      ],
    },
  ],
  refuse: ({ meetings }) => refuseRanges(meetings, 7),
  legend: { here: 'Starts or ends now', lit: 'Running', out: 'Over' },
  *run({ meetings }) {
    const scale = scaleOf(meetings);
    const events = meetings
      .flatMap(([start = 0, end = 0], who) => [
        { time: start, change: 1, who },
        { time: end, change: -1, who },
      ])
      .sort((a, b) => a.time - b.time || a.change - b.change);
    let running = 0;
    let most = 0;
    const view = (done: number): View[] => {
      const event = events[done - 1];
      const past = events.slice(0, done);
      return [
        {
          kind: 'timeline',
          label: 'meetings',
          scale,
          spans: meetings.map(([from = 0, to = 0], who) => {
            const count = past.filter((e) => e.who === who).length;
            const tone = event?.who === who ? 'here' : ([undefined, 'lit', 'out'] as const)[count];
            return { from, to, line: who, ...(tone && { tone }) };
          }),
          ...(event && { moment: { at: event.time, name: `${event.time}` } }),
        },
        {
          kind: 'vars',
          items: [
            ['running', running],
            ['most', most],
          ],
        },
      ];
    };
    yield {
      at: ['events', 'sort'],
      say: 'Each meeting makes two events: plus one when it starts, minus one when it ends.',
      view: view(0),
    };
    for (const [i, { time, change }] of events.entries()) {
      running += change;
      const record = running > most;
      most = Math.max(most, running);
      const what = change === 1 ? 'one starts' : 'one ends';
      yield {
        at: 'change',
        say: `At ${time}, ${what}. Now ${running} ${running === 1 ? 'is' : 'are'} running${record ? ', the most so far' : ''}.`,
        view: view(i + 1),
        row: { Time: time, Change: change === 1 ? '+1' : '-1', Running: running, Most: most },
      };
    }
    yield {
      at: 'end',
      say: `At most ${most} ran at the same time, so ${most} ${most === 1 ? 'room is' : 'rooms are'} enough.`,
      view: view(events.length + 1),
    };
    return most;
  },
});
