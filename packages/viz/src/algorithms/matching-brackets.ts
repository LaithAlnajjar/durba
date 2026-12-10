import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

const CLOSES: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

export const matchingBrackets = defineAlgorithm<{ text: string }>({
  title: 'The last one opened is the first one closed',
  python: `
def is_valid(text: str) -> bool:
    closes = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []
    for c in text:
        if c not in closes:
            stack.append(c)  # @open
        elif stack and stack[-1] == closes[c]:
            stack.pop()  # @close
        else:
            return False  # @wrong
    return not stack  # @end
`,
  typescript: `
function isValid(text: string): boolean {
  const closes: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const c of text) {
    if (!(c in closes)) {
      stack.push(c); // @open
    } else if (stack.at(-1) === closes[c]) {
      stack.pop(); // @close
    } else {
      return false; // @wrong
    }
  }
  return stack.length === 0; // @end
}
`,
  call: { python: 'is_valid(text)', typescript: 'isValid(text)' },
  input: { text: '{[()]()}' },
  alsoCheck: [{ text: '' }, { text: '([)]' }, { text: '((' }, { text: ')' }],
  refuse: ({ text }) =>
    text.length > 12 || /[^()[\]{}]/.test(text)
      ? 'Use up to twelve brackets: ( ) [ ] { }'
      : undefined,
  legend: { here: 'Being read', lit: 'Read', waiting: 'On top: has to close next' },
  *run({ text }) {
    const stack: string[] = [];
    const view = (i: number) => {
      const tones: Record<number, Tone> = {};
      for (let k = 0; k < i && k < text.length; k++) tones[k] = 'lit';
      if (i < text.length) tones[i] = 'here';
      return [
        { kind: 'row' as const, label: 'text', values: [...text], tones },
        {
          kind: 'stack' as const,
          label: 'stack: still open',
          items: [...stack],
          tones: stack.length ? { [stack.length - 1]: 'waiting' as const } : {},
        },
      ];
    };
    for (const [i, c] of [...text].entries()) {
      const partner = CLOSES[c];
      if (partner === undefined) {
        stack.push(c);
        yield {
          at: 'open',
          say: `${c} opens. Put it on the stack.`,
          view: view(i),
          row: { Read: c, Action: 'push', Stack: stack.join(' ') },
        };
      } else if (stack.at(-1) === partner) {
        stack.pop();
        yield {
          at: 'close',
          say: `${c} closes the ${partner} on top. Both are done.`,
          view: view(i),
          row: { Read: c, Action: 'pop', Stack: stack.join(' ') },
        };
      } else {
        const top = stack.at(-1);
        yield {
          at: 'wrong',
          say: top
            ? `${c} can't close ${top}. The brackets don't match.`
            : `${c} has nothing to close. The brackets don't match.`,
          view: view(i),
          row: { Read: c, Action: 'no match', Stack: stack.join(' ') },
        };
        return false;
      }
    }
    const valid = stack.length === 0;
    yield {
      at: 'end',
      say: valid
        ? 'Nothing is left open, so the text is valid.'
        : `${stack.length} still open, so the text is not valid.`,
      view: view(text.length),
    };
    return valid;
  },
});
