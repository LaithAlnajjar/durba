import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const dailyTemperatures = defineAlgorithm<{ temperatures: number[] }>({
  title: 'Waiting for a warmer day',
  python: `
def days_to_wait(temperatures: list[int]) -> list[int]:
    result = [0] * len(temperatures)
    stack: list[int] = []  # days still waiting
    for day, temperature in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < temperature:
            earlier = stack.pop()  # @pop
            result[earlier] = day - earlier  # @pop
        stack.append(day)  # @push
    return result  # @end
`,
  typescript: `
function daysToWait(temperatures: number[]): number[] {
  const result = Array<number>(temperatures.length).fill(0);
  const stack: number[] = []; // days still waiting
  for (const [day, temperature] of temperatures.entries()) {
    while (stack.length > 0 && temperatures[stack.at(-1)!] < temperature) {
      const earlier = stack.pop()!; // @pop
      result[earlier] = day - earlier; // @pop
    }
    stack.push(day); // @push
  }
  return result; // @end
}
`,
  call: { python: 'days_to_wait(temperatures)', typescript: 'daysToWait(temperatures)' },
  input: { temperatures: [21, 18, 16, 19, 23, 20, 22] },
  alsoCheck: [{ temperatures: [] }, { temperatures: [3, 2, 1] }, { temperatures: [5, 5, 6] }],
  refuse: ({ temperatures }) =>
    temperatures.length > 10 || temperatures.some((t) => !(t >= 0))
      ? 'Use up to ten temperatures, none below zero.'
      : undefined,
  legend: { here: 'Today', waiting: 'Still waiting', lit: 'Has its answer' },
  *run({ temperatures }) {
    const n = temperatures.length;
    const result = Array<number>(n).fill(0);
    const answered = new Set<number>();
    const stack: number[] = [];
    const view = (day: number) => {
      const tones: Record<number, Tone> = {};
      for (const d of stack) tones[d] = 'waiting';
      for (const d of answered) tones[d] = 'lit';
      if (day < n) tones[day] = 'here';
      return [
        { kind: 'row' as const, label: 'temperatures', values: temperatures, tones },
        {
          kind: 'stack' as const,
          label: 'stack: days still waiting',
          items: stack.map((d) => `day ${d}: ${temperatures[d]}`),
        },
        {
          kind: 'row' as const,
          label: 'result',
          values: result.map((r, d) => (answered.has(d) || day >= n ? r : null)),
          tones: Object.fromEntries([...answered].map((d) => [d, 'lit' as const])),
        },
      ];
    };
    for (const [day, temperature] of temperatures.entries()) {
      while (stack.length && (temperatures[stack.at(-1) as number] as number) < temperature) {
        const earlier = stack.pop() as number;
        result[earlier] = day - earlier;
        answered.add(earlier);
        yield {
          at: 'pop',
          say: `Today's ${temperature} is warmer than the ${temperatures[earlier]} of day ${earlier}. That day waited ${day - earlier}.`,
          view: view(day),
          row: {
            Day: day,
            Temperature: temperature,
            Action: `answer day ${earlier}: ${day - earlier}`,
            Waiting: stack.map((d) => temperatures[d]).join(', '),
          },
        };
      }
      const top = stack.at(-1);
      stack.push(day);
      yield {
        at: 'push',
        say:
          top === undefined
            ? `Nobody else is waiting. Day ${day} starts to wait.`
            : `Today's ${temperature} is not warmer than the ${temperatures[top]} on top. Day ${day} waits too.`,
        view: view(day),
        row: {
          Day: day,
          Temperature: temperature,
          Action: 'wait',
          Waiting: stack.map((d) => temperatures[d]).join(', '),
        },
      };
    }
    yield {
      at: 'end',
      say: stack.length
        ? 'The days left on the stack never get a warmer one. They keep 0.'
        : 'Every day has its answer.',
      view: view(n),
    };
    return result;
  },
});
