import { defineAlgorithm } from '../define';
import type { Pointer, Tone, Value } from '../views';

export const manacher = defineAlgorithm<{ text: string }>({
  title: 'Mirror inside the rightmost palindrome',
  python: `
def manacher_radii(text: str) -> list[int]:
    t = "^#" + "#".join(text) + "#$"  # @start
    p = [0] * len(t)  # @start
    center = right = 0
    for i in range(1, len(t) - 1):
        if i < right:
            mirror = 2 * center - i  # @copy
            p[i] = min(right - i, p[mirror])  # @copy
        while t[i + p[i] + 1] == t[i - p[i] - 1]:
            p[i] += 1  # @expand
        if i + p[i] > right:
            center, right = i, i + p[i]  # @window
    return p  # @end
`,
  typescript: `
function manacherRadii(text: string): number[] {
  const t = \`^#\${[...text].join('#')}#$\`; // @start
  const p = new Array<number>(t.length).fill(0); // @start
  let center = 0;
  let right = 0;
  for (let i = 1; i < t.length - 1; i++) {
    if (i < right) {
      const mirror = 2 * center - i; // @copy
      p[i] = Math.min(right - i, p[mirror]); // @copy
    }
    while (t[i + p[i] + 1] === t[i - p[i] - 1]) p[i]++; // @expand
    if (i + p[i] > right) {
      center = i; // @window
      right = i + p[i]; // @window
    }
  }
  return p; // @end
}
`,
  call: { python: 'manacher_radii(text)', typescript: 'manacherRadii(text)' },
  input: { text: 'aabba' },
  alsoCheck: [{ text: 'a' }, { text: 'aaaa' }, { text: 'abc' }, { text: 'abacaba' }],
  refuse: ({ text }) =>
    text.length < 1 || text.length > 7 || !/^[a-z]+$/.test(text)
      ? 'Use 1 to 7 small letters from a to z.'
      : undefined,
  legend: {
    here: 'Current centre',
    waiting: 'Mirror across centre',
    lit: 'Palindrome around i',
    found: 'Longest palindrome',
  },
  *run({ text }) {
    const t = `^#${[...text].join('#')}#$`;
    const p = new Array<number>(t.length).fill(0);
    let center = 0;
    let right = 0;
    let bestI = 1;

    const palFor = (idx: number) => {
      const r = p[idx] ?? 0;
      const start = Math.floor((idx - r) / 2);
      return text.slice(start, start + r);
    };

    const view = (upTo: number, tones: Record<number, Tone>, pointers: Pointer[]) => [
      {
        kind: 'row' as const,
        label: 't (with # and sentinels)',
        values: [...t],
        tones,
        pointers,
        ...(right > 0
          ? { range: { from: 2 * center - right, to: right, label: 'rightmost palindrome' } }
          : {}),
      },
      {
        kind: 'row' as const,
        label: 'p (radius = palindrome length in text)',
        values: p.map(
          (v, idx): Value => (idx === 0 || idx === t.length - 1 || idx <= upTo ? v : ''),
        ),
      },
      {
        kind: 'vars' as const,
        items: [
          ['center', center],
          ['right', right],
          ['longest', palFor(bestI) || '—'],
        ] as [string, Value][],
      },
    ];

    yield {
      at: 'start',
      say: `Insert # between every letter of "${text}" and add sentinels ^ and $. Now odd and even palindromes both have a single centre.`,
      view: view(0, {}, []),
    };

    for (let i = 1; i < t.length - 1; i++) {
      const inside = i < right;
      const mirror = 2 * center - i;
      const copied = inside ? Math.min(right - i, p[mirror] ?? 0) : 0;
      let radius = copied;
      while (t[i + radius + 1] === t[i - radius - 1]) radius++;
      p[i] = radius;
      if (radius > (p[bestI] ?? 0)) bestI = i;

      const expanded = radius - copied;
      const moved = i + radius > right;
      const tones: Record<number, Tone> = {};
      for (let k = i - radius; k <= i + radius; k++) tones[k] = 'lit';
      if (inside) tones[mirror] = 'waiting';
      tones[i] = 'here';

      const pointers: Pointer[] = [{ name: 'i', at: i }];
      if (inside) pointers.push({ name: 'mirror', at: mirror });

      if (moved) {
        center = i;
        right = i + radius;
      }

      const markers = [
        ...(inside ? ['copy'] : []),
        ...(expanded > 0 ? ['expand'] : []),
        ...(moved ? ['window'] : []),
      ];

      yield {
        at: markers.length > 0 ? markers : 'expand',
        say: inside
          ? `Position ${i} (${t[i]}) is inside the known palindrome. Its mirror ${mirror} gives at least min(${right - i + (moved ? radius - copied : 0)}, ${p[mirror]}) = ${copied}. ${
              expanded > 0
                ? `Expanding adds ${expanded}, reaching radius ${radius} ("${palFor(i)}").`
                : `No further expansion; radius stays ${radius}${radius > 0 ? ` ("${palFor(i)}")` : ''}.`
            }`
          : radius > 0
            ? `Position ${i} (${t[i]}) is outside the known stretch. Expanding gives radius ${radius} ("${palFor(i)}").`
            : `Position ${i} (${t[i]}) cannot expand; radius is 0.`,
        view: view(i, tones, pointers),
        row: {
          i,
          't[i]': t[i] ?? '',
          mirror: inside ? mirror : '-',
          copied,
          'p[i]': radius,
          right,
        },
      };
    }

    const bestR = p[bestI] ?? 0;
    const finalTones: Record<number, Tone> = {};
    for (let k = bestI - bestR; k <= bestI + bestR; k++) finalTones[k] = 'found';
    yield {
      at: 'end',
      say: `Done. The longest palindrome is "${palFor(bestI)}" (radius ${bestR} at centre ${bestI}).`,
      view: view(t.length - 1, finalTones, [{ name: 'best', at: bestI }]),
    };
    return p;
  },
});
