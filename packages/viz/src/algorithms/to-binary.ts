import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const toBinary = defineAlgorithm<{ n: number }>({
  title: 'Every call waits for the one it made',
  python: `
def to_binary(n: int) -> str:
    if n <= 1:
        return str(n)  # @base
    front = to_binary(n // 2)  # @call
    return front + str(n % 2)  # @after
`,
  typescript: `
function toBinary(n: number): string {
  if (n <= 1) return String(n); // @base
  const front = toBinary(Math.floor(n / 2)); // @call
  return front + (n % 2); // @after
}
`,
  call: { python: 'to_binary(n)', typescript: 'toBinary(n)' },
  input: { n: 13 },
  alsoCheck: [{ n: 0 }, { n: 1 }, { n: 8 }, { n: 255 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 0 && n <= 1023 ? undefined : 'Use a whole number from 0 to 1023.',
  legend: { here: 'Running now', waiting: 'Waiting for the next call' },
  *run({ n }) {
    const open: number[] = [];
    const view = (front: string | null, returns: string | null) => {
      const tones: Record<number, Tone> = {};
      for (const i of open.keys()) tones[i] = i === open.length - 1 ? 'here' : 'waiting';
      return [
        { kind: 'stack' as const, label: 'call stack', items: open.map((m) => `n = ${m}`), tones },
        {
          kind: 'vars' as const,
          items: [
            ['front', front],
            ['returns', returns],
          ] as [string, string | null][],
        },
      ];
    };

    function* call(m: number): Generator<Step, string> {
      open.push(m);
      if (m <= 1) {
        yield {
          at: 'base',
          say: `${m} has only one digit. This call needs nobody, so it returns "${m}".`,
          view: view(null, String(m)),
          row: { Call: `n = ${m}`, Gets: '-', Returns: String(m) },
        };
        open.pop();
        return String(m);
      }
      const half = Math.floor(m / 2);
      yield {
        at: 'call',
        say: `n = ${m} asks for the digits of ${half}, and waits here.`,
        view: view(null, null),
      };
      const front = yield* call(half);
      const answer = front + (m % 2);
      yield {
        at: 'after',
        say: `n = ${m} continues where it stopped. It got "${front}", adds its own last digit ${m % 2}, and returns "${answer}".`,
        view: view(front, answer),
        row: { Call: `n = ${m}`, Gets: front, Returns: answer },
      };
      open.pop();
      return answer;
    }

    return yield* call(n);
  },
});
