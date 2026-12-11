import { CodeBlock } from '@/shared/code-block';
import { CompiledText } from '@/shared/compile-mdx';
import { Table } from '@/shared/table';

const components = { pre: CodeBlock, table: Table };

export function Markdown({ source }: { source: string }) {
  return source ? <CompiledText source={source} format="md" components={components} /> : null;
}
