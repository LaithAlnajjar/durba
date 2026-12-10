import type { Root } from 'mdast';

/**
 * Drops code blocks marked `check`. They hold the assertions that the content tests run against the
 * code above them, and readers don't need to see them.
 */
export function hideChecks() {
  return (tree: Root) => {
    tree.children = tree.children.filter(
      (node) => !(node.type === 'code' && node.meta?.split(' ').includes('check')),
    );
  };
}
