import { describe, expect, it } from 'vitest';
import { pythonSyntaxErrors, runPython, runTypeScript } from './index';

// Each test starts Python or the TypeScript compiler, which is slow on a busy machine.
describe('running code', { timeout: 60_000 }, () => {
  it('passes good code and provides the node helpers', () => {
    expect(
      runPython([{ name: 'ok', code: 'assert list_to_array(list_from([1, 2])) == [1, 2]' }]),
    ).toEqual([]);
    expect(
      runTypeScript([
        {
          name: 'ok',
          code: 'assert.deepEqual(treeToArray(treeFrom([1, null, 2])), [1, null, 2]);',
        },
      ]),
    ).toEqual([]);
  });

  it('names the unit and line that failed', () => {
    expect(runPython([{ name: 'a.mdx:9', code: 'x = 1\nassert x == 2' }])[0]).toMatch(
      /^a\.mdx:9, code line 2: AssertionError/,
    );
    expect(
      runTypeScript([{ name: 'a.mdx:9', code: 'const x: number = 1;\nassert.equal(x, 2);' }])[0],
    ).toMatch(/^a\.mdx:9, code line 2:/);
  });

  it('reports type errors and syntax errors', () => {
    expect(runTypeScript([{ name: 'b', code: 'const x: string = 1;' }])[0]).toContain(
      'b, code line 1',
    );
    expect(pythonSyntaxErrors([{ name: 'b', code: 'if True' }])).toHaveLength(1);
  });
});
