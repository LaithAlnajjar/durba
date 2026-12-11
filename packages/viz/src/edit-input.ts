import type { Algorithm, Input } from './define';

/** Text for each input box. Strings are shown without quotes. */
export function inputToText(input: Input): Record<string, string> {
  return Object.fromEntries(
    Object.entries(input).map(([name, value]) => [
      name,
      typeof value === 'string' ? value : JSON.stringify(value).replaceAll(',', ', '),
    ]),
  );
}

/** Reads edited boxes back, or says what is wrong in words a person can act on. */
export function textToInput(
  algorithm: Algorithm,
  text: Record<string, string>,
): { input: Input } | { problem: string } {
  const input: Input = {};
  const examples = inputToText(algorithm.input);
  for (const [name, example] of Object.entries(algorithm.input)) {
    const raw = text[name] ?? '';
    if (typeof example === 'string') {
      input[name] = raw;
      continue;
    }
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      return { problem: `${name} should look like ${examples[name]}.` };
    }
    if (shape(value) !== shape(example) && !(Array.isArray(value) && value.length === 0)) {
      return { problem: `${name} should look like ${examples[name]}.` };
    }
    input[name] = value;
  }
  const problem = algorithm.refuse?.(input);
  return problem ? { problem } : { input };
}

/** A rough type, such as `number[][]`. Mixed arrays are spelled out, so they match nothing. */
function shape(value: unknown): string {
  if (!Array.isArray(value)) return value === null ? 'null' : typeof value;
  const inner = [...new Set(value.filter((v) => v !== null).map(shape))];
  return `(${inner.join('|')})[]`;
}
