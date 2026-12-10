import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { Table } from '@/shared/table';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { Callout, Takeaways } from './blocks';
import { SectionHeading } from './section-heading';
import { SelfTest } from './self-test';

/** Everything a guide can use, apart from its headings. */
const components = {
  Callout,
  CodePair,
  SelfTest,
  Takeaways,
  Visualizer,
  pre: CodeBlock,
  table: Table,
};

/** A chapter: its headings light up as you read. */
export function ChapterBody({ source }: { source: string }) {
  return (
    <CompiledText source={source} format="mdx" components={{ ...components, h2: SectionHeading }} />
  );
}

export function CheatSheetBody({ source }: { source: string }) {
  return <CompiledText source={source} format="mdx" components={components} />;
}
