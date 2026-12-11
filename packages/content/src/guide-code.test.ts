import { expect, it } from 'vitest';
import { codeUnits } from './guide-code';

const fence = (info: string, code: string) => `\`\`\`${info}\n${code}\n\`\`\``;

it('groups code with the next check in the same language', () => {
  const body = [
    fence('python', 'a = 1'),
    fence('typescript', 'const a = 1;'),
    fence('python', 'b = 2'),
    fence('python check', 'assert a < b'),
    fence('typescript check', 'assert(a);'),
    fence('python fragment', 'while a < b:\n    a += 1'),
    fence('text', 'ignored'),
  ].join('\n');
  expect(codeUnits('x.mdx', body, 10)).toEqual([
    { language: 'python', name: 'x.mdx:10', code: 'a = 1\nb = 2\nassert a < b', fragment: false },
    { language: 'typescript', name: 'x.mdx:13', code: 'const a = 1;\nassert(a);', fragment: false },
    { language: 'python', name: 'x.mdx:25', code: 'while a < b:\n    a += 1', fragment: true },
  ]);
});

it('refuses code that nothing checks', () => {
  expect(() => codeUnits('x.mdx', fence('python', 'a = 1'))).toThrow('x.mdx:1');
});
