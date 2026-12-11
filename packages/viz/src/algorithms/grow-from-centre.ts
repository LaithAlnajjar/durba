import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const growFromCentre = defineAlgorithm<{ text: string }>({
  title: 'Grow from every centre',
  python: `
def longest_palindrome(text: str) -> str:
    best = ""
    for centre in range(len(text)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            while left >= 0 and right < len(text) and text[left] == text[right]:
                left -= 1  # @grow
                right += 1  # @grow
            if right - left - 1 > len(best):
                best = text[left + 1:right]  # @better
    return best  # @end
`,
  typescript: `
function longestPalindrome(text: string): string {
  let best = '';
  for (let centre = 0; centre < text.length; centre++) {
    for (let [left, right] of [[centre, centre], [centre, centre + 1]]) {
      while (left >= 0 && right < text.length && text[left] === text[right]) {
        left--; // @grow
        right++; // @grow
      }
      if (right - left - 1 > best.length) best = text.slice(left + 1, right); // @better
    }
  }
  return best; // @end
}
`,
  call: { python: 'longest_palindrome(text)', typescript: 'longestPalindrome(text)' },
  input: { text: 'caabaad' },
  alsoCheck: [{ text: 'a' }, { text: 'ab' }, { text: 'abba' }, { text: 'xabcba' }],
  refuse: ({ text }) =>
    text.length < 1 || text.length > 10 ? 'Use a text of 1 to 10 letters.' : undefined,
  legend: {
    here: 'Centre',
    waiting: 'The same on both sides',
    out: 'Different',
    found: 'The longest so far',
  },
  *run({ text }) {
    let best = '';
    let bestAt = 0;
    const view = (tones: Record<number, Tone>) => [
      { kind: 'row' as const, label: 'text', values: [...text], tones },
      { kind: 'vars' as const, items: [['best', best || '–']] as [string, string][] },
    ];
    for (let centre = 0; centre < text.length; centre++) {
      for (const width of [0, 1]) {
        let [left, right] = [centre, centre + width];
        while (left >= 0 && right < text.length && text[left] === text[right]) {
          left--;
          right++;
        }
        const length = right - left - 1;
        if (length <= 0) continue;
        const found = text.slice(left + 1, right);
        const better = length > best.length;
        if (better) [best, bestAt] = [found, left + 1];
        const tones: Record<number, Tone> = {};
        for (let i = left + 1; i < right; i++) tones[i] = 'waiting';
        tones[centre] = 'here';
        if (width) tones[centre + 1] = 'here';
        const stopped = left >= 0 && right < text.length;
        if (stopped) {
          tones[left] = 'out';
          tones[right] = 'out';
        }
        const where = width ? `Centre between ${centre} and ${centre + 1}` : `Centre at ${centre}`;
        yield {
          at: better ? ['grow', 'better'] : 'grow',
          say: `${where}: it grows to “${found}”. ${
            stopped ? `Then ${text[left]} and ${text[right]} differ.` : 'Then the text ends.'
          }${better ? ' The longest so far.' : ''}`,
          view: view(tones),
        };
      }
    }
    const tones: Record<number, Tone> = {};
    for (let i = bestAt; i < bestAt + best.length; i++) tones[i] = 'found';
    yield { at: 'end', say: `The longest palindrome is “${best}”.`, view: view(tones) };
    return best;
  },
});
