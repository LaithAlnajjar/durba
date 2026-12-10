import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { Table } from '@/shared/table';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { Callout, SelfTest, Takeaways } from './blocks';
import { SectionHeading } from './section-heading';

const components = {
  Callout,
  CodePair,
  SelfTest,
  Takeaways,
  Visualizer,
  h2: SectionHeading,
  pre: CodeBlock,
  table: Table,
};

export function ChapterBody({ source }: { source: string }) {
  return <CompiledText source={source} format="mdx" components={components} />;
}
