import { defineAlgorithm } from '../define';
import type { MapView, Tone } from '../views';

export const longestUnique = defineAlgorithm<{ text: string }>({
  title: 'Grow on the right, repair on the left',
  python: `
def longest_unique(text: str) -> int:
    inside: set[str] = set()
    left = 0
    best = 0
    for right, letter in enumerate(text):
        while letter in inside:  # @shrink
            inside.remove(text[left])  # @shrink
            left += 1  # @shrink
        inside.add(letter)  # @grow
        best = max(best, right - left + 1)  # @grow
    return best  # @end
`,
  typescript: `
function longestUnique(text: string): number {
  const inside = new Set<string>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (inside.has(text[right])) {  // @shrink
      inside.delete(text[left]); // @shrink
      left++; // @shrink
    }
    inside.add(text[right]); // @grow
    best = Math.max(best, right - left + 1); // @grow
  }
  return best; // @end
}
`,
  call: { python: 'longest_unique(text)', typescript: 'longestUnique(text)' },
  input: { text: 'lantern' },
  alsoCheck: [{ text: '' }, { text: 'aaa' }, { text: 'abba' }, { text: 'abcabcbb' }],
  refuse: ({ text }) => (text.length > 12 ? 'Use up to twelve letters.' : undefined),
  legend: { here: 'Wants to come in', lit: 'In the window', out: 'Left behind' },
  *run({ text }) {
    const inside = new Set<string>();
    let left = 0;
    let best = 0;
    const view = (right: number) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < right; i++) tones[i] = i < left ? 'out' : 'lit';
      if (right < text.length) tones[right] = 'here';
      const set: MapView = {
        kind: 'map',
        label: 'inside',
        entries: [...inside].map((c): [string] => [c]),
      };
      return [
        {
          kind: 'row' as const,
          label: 'text',
          values: [...text],
          tones,
          pointers:
            right < text.length
              ? [
                  { name: 'left', at: left },
                  { name: 'right', at: right },
                ]
              : [],
        },
        set,
        { kind: 'vars' as const, items: [['best', best]] as [string, number][] },
      ];
    };
    for (let right = 0; right < text.length; right++) {
      const letter = text[right] as string;
      while (inside.has(letter)) {
        const leaving = text[left] as string;
        inside.delete(leaving);
        left++;
        yield {
          at: 'shrink',
          say:
            leaving === letter
              ? `The first "${letter}" leaves. Now the new one fits.`
              : `"${letter}" is already inside. Let "${leaving}" leave on the left and check again.`,
          view: view(right),
          row: {
            Letter: letter,
            Action: `"${leaving}" leaves`,
            Window: text.slice(left, right),
            Best: best,
          },
        };
      }
      inside.add(letter);
      best = Math.max(best, right - left + 1);
      yield {
        at: 'grow',
        say: `"${letter}" comes in. The window "${text.slice(left, right + 1)}" has ${right - left + 1}. The best is ${best}.`,
        view: view(right),
        row: {
          Letter: letter,
          Action: `"${letter}" comes in`,
          Window: text.slice(left, right + 1),
          Best: best,
        },
      };
    }
    yield {
      at: 'end',
      say: `The longest stretch without a repeat has ${best} letters.`,
      view: view(text.length),
    };
    return best;
  },
});
