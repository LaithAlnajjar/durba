import type { Pattern } from '@lt/content';
import { CompiledText } from '@/shared/compile-mdx';
import { Table } from '@/shared/table';

const COLUMNS = {
  clue: 'What you notice',
  approach: 'What to try',
  invariant: 'What stays true',
  mistake: 'Common mistake',
} as const;

/** How to recognise each pattern. `short` keeps only the clue and the approach. */
export function PatternTable({ patterns, short }: { patterns: Pattern[]; short?: boolean }) {
  const columns: (keyof Pattern)[] = short
    ? ['clue', 'approach']
    : ['clue', 'approach', 'invariant', 'mistake'];
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const source = [
    line(columns.map((c) => COLUMNS[c])),
    line(columns.map(() => '---')),
    ...patterns.map((p) => line(columns.map((c) => p[c].replaceAll('|', '\\|')))),
  ].join('\n');
  return (
    <div className="pattern-table" data-full={!short || undefined}>
      <CompiledText source={source} format="md" components={{ table: Table }} />
    </div>
  );
}
