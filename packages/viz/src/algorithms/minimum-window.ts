import { defineAlgorithm } from '../define';
import type { MapView, Tone } from '../views';

export const minimumWindow = defineAlgorithm<{ text: string; wanted: string }>({
  title: 'Keep track of what is still missing',
  python: `
def minimum_window(text: str, wanted: str) -> str:
    need: dict[str, int] = {}  # @start
    for letter in wanted:
        need[letter] = need.get(letter, 0) + 1  # @start
    missing = len(wanted)  # @start
    left, best = 0, ""
    for right, letter in enumerate(text):
        if letter in need:
            if need[letter] > 0:  # @grow
                missing -= 1  # @grow
            need[letter] -= 1  # @grow
        while missing == 0:
            if not best or right - left + 1 < len(best):  # @shrink
                best = text[left:right + 1]  # @shrink
            if text[left] in need:
                need[text[left]] += 1  # @shrink
                if need[text[left]] > 0:  # @shrink
                    missing += 1  # @shrink
            left += 1  # @shrink
    return best  # @end
`,
  typescript: `
function minimumWindow(text: string, wanted: string): string {
  const need = new Map<string, number>(); // @start
  for (const letter of wanted) need.set(letter, (need.get(letter) ?? 0) + 1); // @start
  let missing = wanted.length; // @start
  let [left, best] = [0, ''];
  for (let right = 0; right < text.length; right++) {
    const count = need.get(text[right]);
    if (count !== undefined) {
      if (count > 0) missing--; // @grow
      need.set(text[right], count - 1); // @grow
    }
    while (missing === 0) {
      if (!best || right - left + 1 < best.length) best = text.slice(left, right + 1); // @shrink
      const back = need.get(text[left]);
      if (back !== undefined) {
        need.set(text[left], back + 1); // @shrink
        if (back + 1 > 0) missing++; // @shrink
      }
      left++; // @shrink
    }
  }
  return best; // @end
}
`,
  call: { python: 'minimum_window(text, wanted)', typescript: 'minimumWindow(text, wanted)' },
  input: { text: 'acbbaca', wanted: 'aab' },
  alsoCheck: [
    { text: 'a', wanted: 'b' },
    { text: 'abc', wanted: 'cab' },
    { text: 'xaybzc', wanted: 'bc' },
  ],
  refuse: ({ text, wanted }) =>
    text.length > 12 || wanted.length > 6 || !wanted
      ? 'Use up to twelve letters of text, and one to six wanted letters.'
      : undefined,
  legend: {
    here: 'Just came in',
    lit: 'In the window',
    waiting: 'About to leave',
    out: 'Left behind',
  },
  *run({ text, wanted }) {
    const need = new Map<string, number>();
    for (const letter of wanted) need.set(letter, (need.get(letter) ?? 0) + 1);
    let missing = wanted.length;
    let [left, best] = [0, ''];
    const view = (right: number, leaving = false) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i <= right && i < text.length; i++) tones[i] = i < left ? 'out' : 'lit';
      if (leaving) tones[left] = 'waiting';
      else if (right >= 0 && right < text.length) tones[right] = 'here';
      const map: MapView = {
        kind: 'map',
        label: 'need: letter, how many more',
        entries: [...need],
      };
      const letter = text[leaving ? left : right];
      if (letter !== undefined && need.has(letter)) map.here = letter;
      return [
        { kind: 'row' as const, label: 'text', values: [...text], tones },
        map,
        {
          kind: 'vars' as const,
          items: [
            ['missing', missing],
            ['best', best || '–'],
          ] as [string, string | number][],
        },
      ];
    };
    yield {
      at: 'start',
      say: `We need every letter of "${wanted}". All ${wanted.length} are missing.`,
      view: view(-1),
    };
    for (let right = 0; right < text.length; right++) {
      const letter = text[right] as string;
      const count = need.get(letter);
      if (count !== undefined) {
        if (count > 0) missing--;
        need.set(letter, count - 1);
      }
      let say = `"${letter}" comes in. We don't need it.`;
      if (count !== undefined && count > 0)
        say = `"${letter}" comes in, and we needed it. ${missing} missing.`;
      else if (count !== undefined)
        say = `"${letter}" comes in, but we already had enough. It is a spare.`;
      yield {
        at: 'grow',
        say,
        view: view(right),
        row: {
          Window: text.slice(left, right + 1),
          Event: `"${letter}" in`,
          Missing: missing,
          Best: best,
        },
      };
      while (missing === 0) {
        const window = text.slice(left, right + 1);
        const shorter = !best || window.length < best.length;
        if (shorter) best = window;
        const leaving = text[left] as string;
        const back = need.get(leaving);
        const hurts = back !== undefined && back + 1 > 0;
        const why =
          back === undefined
            ? 'is not needed'
            : hurts
              ? 'was needed, so one is missing again'
              : 'was a spare';
        yield {
          at: 'shrink',
          say: `"${window}" has everything${shorter ? ' and is the shortest so far' : ''}. Let "${leaving}" leave: it ${why}.`,
          view: view(right, true),
          row: { Window: window, Event: `"${leaving}" out`, Missing: hurts ? 1 : 0, Best: best },
        };
        if (back !== undefined) {
          need.set(leaving, back + 1);
          if (hurts) missing++;
        }
        left++;
      }
    }
    yield {
      at: 'end',
      say: best
        ? `The shortest window with every letter is "${best}".`
        : 'No window has every letter.',
      view: view(text.length),
    };
    return best;
  },
});
