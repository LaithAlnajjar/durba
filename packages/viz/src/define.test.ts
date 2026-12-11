import { describe, expect, it } from 'vitest';
import { hasDuplicate } from './algorithms/has-duplicate';
import { activeLines, readMarkers } from './code';
import { type Algorithm, MAX_STEPS, trace } from './define';
import { inputToText, textToInput } from './edit-input';

const algorithm: Algorithm = hasDuplicate;

it('takes a snapshot per step, even when the run reuses one array', () => {
  const growing: Algorithm = {
    ...algorithm,
    *run() {
      const values: number[] = [];
      for (const n of [1, 2]) {
        values.push(n);
        yield { at: 'x', say: '', view: [{ kind: 'row', values }] };
      }
    },
  };
  expect(trace(growing, {}).steps.map((s) => s.view)).toEqual([
    [{ kind: 'row', values: [1] }],
    [{ kind: 'row', values: [1, 2] }],
  ]);
});

it('stops a run that never ends', () => {
  const endless: Algorithm = {
    ...algorithm,
    *run() {
      for (;;) yield { at: 'x', say: '', view: [] };
    },
  };
  expect(() => trace(endless, {})).toThrow(`${MAX_STEPS} steps`);
});

it('removes line markers and remembers them', () => {
  const marked = readMarkers('a = 1  # @one\nb = 2  # a note\nreturn b  # @one, two');
  expect(marked.code).toBe('a = 1\nb = 2  # a note\nreturn b');
  expect(activeLines(marked.lines, ['one'])).toEqual([0, 2]);
  expect(activeLines(marked.lines, 'two')).toEqual([2]);
});

describe('edited input', () => {
  it('reads its own text back', () => {
    expect(textToInput(algorithm, inputToText(algorithm.input))).toEqual({
      input: algorithm.input,
    });
  });

  it('refuses broken text, the wrong shape and inputs the algorithm cannot show', () => {
    expect(textToInput(algorithm, { nums: '[1, 2' })).toHaveProperty('problem');
    expect(textToInput(algorithm, { nums: '["a"]' })).toHaveProperty('problem');
    expect(textToInput(algorithm, { nums: '[-1]' })).toHaveProperty('problem');
  });
});
