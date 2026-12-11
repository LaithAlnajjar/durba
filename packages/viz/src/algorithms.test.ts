import { runPython, runTypeScript, type Unit } from '@lt/code-check';
import { describe, expect, it } from 'vitest';
import { algorithms } from './algorithms';
import { readMarkers } from './code';
import { type Input, trace } from './define';

const entries = Object.entries(algorithms);

describe.each(entries)('%s', (_id, algorithm) => {
  it('only points at lines that exist in both languages', () => {
    const python = readMarkers(algorithm.python).lines;
    const typescript = readMarkers(algorithm.typescript).lines;
    for (const input of [algorithm.input, ...algorithm.alsoCheck]) {
      for (const step of trace(algorithm, input).steps) {
        for (const name of [step.at].flat()) {
          expect(python, `python has no @${name}`).toHaveProperty([name]);
          expect(typescript, `typescript has no @${name}`).toHaveProperty([name]);
        }
      }
    }
  });

  it('accepts its own example as edited input', () => {
    expect(algorithm.refuse?.(algorithm.input)).toBeUndefined();
  });
});

/** The promise behind every walkthrough: the steps end where the code shown beside them ends. */
describe('steps match the code', () => {
  const cases = entries.flatMap(([id, algorithm]) =>
    [algorithm.input, ...algorithm.alsoCheck].map((input) => ({
      name: `${id} with ${JSON.stringify(input)}`,
      algorithm,
      input,
      expected: JSON.stringify(trace(algorithm, input).result),
    })),
  );

  it('in Python', () => {
    const units = cases.map(
      ({ name, algorithm, input, expected }): Unit => ({
        name,
        code: `${readMarkers(algorithm.python).code}
import json as _json
${declare(input, (key, value) => `${key} = _json.loads(${JSON.stringify(value)})`)}
_got, _want = _json.loads(_json.dumps(${algorithm.call.python})), _json.loads(${JSON.stringify(expected)})
assert _got == _want, f"code gives {_got}, steps give {_want}"`,
      }),
    );
    expect(runPython(units)).toEqual([]);
  }, 60_000);

  it('in TypeScript', () => {
    const units = cases.map(
      ({ name, algorithm, input, expected }): Unit => ({
        name,
        code: `${readMarkers(algorithm.typescript).code}
// biome-ignore lint: test glue
${declare(input, (key, value) => `const ${key}: any = JSON.parse(${JSON.stringify(value)});`)}
assert.deepEqual(JSON.parse(JSON.stringify(${algorithm.call.typescript})), JSON.parse(${JSON.stringify(expected)}));`,
      }),
    );
    expect(runTypeScript(units)).toEqual([]);
  }, 120_000);
});

function declare(input: Input, line: (key: string, json: string) => string): string {
  return Object.entries(input)
    .map(([key, value]) => line(key, JSON.stringify(value)))
    .join('\n');
}
