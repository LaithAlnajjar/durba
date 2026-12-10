import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const deleteFromSearchTree = defineAlgorithm<{ tree: TreeInput; value: number }>({
  title: 'Replace it with the next larger value',
  python: `
def delete(node: TreeNode | None, value: int) -> TreeNode | None:
    if node is None:
        return None
    if value < node.val:
        node.left = delete(node.left, value)  # @search
    elif value > node.val:
        node.right = delete(node.right, value)  # @search
    elif node.left is None:
        return node.right  # @one
    elif node.right is None:
        return node.left  # @one
    else:
        following = node.right  # @next
        while following.left:  # @next
            following = following.left  # @next
        node.val = following.val  # @copy
        node.right = delete(node.right, following.val)  # @copy
    return node
`,
  typescript: `
function remove(node: TreeNode | null, value: number): TreeNode | null {
  if (node === null) return null;
  if (value < node.val) {
    node.left = remove(node.left, value); // @search
  } else if (value > node.val) {
    node.right = remove(node.right, value); // @search
  } else if (node.left === null) {
    return node.right; // @one
  } else if (node.right === null) {
    return node.left; // @one
  } else {
    let following = node.right; // @next
    while (following.left) following = following.left; // @next
    node.val = following.val; // @copy
    node.right = remove(node.right, following.val); // @copy
  }
  return node;
}
`,
  call: {
    python: 'tree_to_array(delete(tree_from(tree), value))',
    typescript: 'treeToArray(remove(treeFrom(tree), value))',
  },
  input: { tree: [8, 4, 12, 2, 6, 10, 14, null, null, 5, 7, 9], value: 8 },
  alsoCheck: [
    { tree: [], value: 1 },
    { tree: [1], value: 1 },
    { tree: [4, 2, 6], value: 5 },
    { tree: [4, 2, 6, 1], value: 2 },
    { tree: [4, 2, 6, null, 3, null, 7], value: 4 },
  ],
  refuse: ({ tree }) => refuseTree(tree),
  legend: {
    here: 'Looking here',
    waiting: 'On the way',
    found: 'Takes its place',
    out: 'To be removed',
  },
  *run({ tree, value }) {
    let root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const view = () => [{ kind: 'tree' as const, nodes: drawTree(root, tones) }];

    /** Returns what should stand where `node` stood. `replace` puts it there, so it can be drawn. */
    function* remove(
      node: Branch | undefined,
      target: number,
      replace: (next: Branch | undefined) => void,
    ): Generator<Step> {
      if (!node) return;
      if (target !== node.val) {
        const left = target < node.val;
        tones[node.id] = 'here';
        yield {
          at: 'search',
          say: `${target} is ${left ? 'less' : 'more'} than ${node.val}, so it can only be on the ${left ? 'left' : 'right'}.`,
          view: view(),
        };
        tones[node.id] = 'waiting';
        yield* remove(left ? node.left : node.right, target, (next) => {
          if (left) node.left = next;
          else node.right = next;
        });
        return;
      }
      tones[node.id] = 'out';
      if (!node.left || !node.right) {
        const child = node.left ?? node.right;
        yield {
          at: 'one',
          say: child
            ? `${node.val} has one child, ${child.val}. That child moves up into its place.`
            : `${node.val} has no children. Its place becomes empty.`,
          view: view(),
        };
        replace(child);
        yield { at: 'one', say: `${node.val} is out of the tree.`, view: view() };
        return;
      }
      let following = node.right;
      while (following.left) following = following.left;
      tones[following.id] = 'found';
      yield {
        at: 'next',
        say: `${node.val} has two children. The next larger value is ${following.val}: one step right, then left as far as possible.`,
        view: view(),
      };
      node.val = following.val;
      tones[node.id] = 'found';
      tones[following.id] = 'out';
      yield {
        at: 'copy',
        say: `Write ${following.val} here. Now remove the old ${following.val} from the right side.`,
        view: view(),
      };
      yield* remove(node.right, following.val, (next) => {
        node.right = next;
      });
    }

    yield* remove(root, value, (next) => {
      root = next;
    });
    return levels(root);
  },
});

/** The tree level by level, with null for a missing child and none at the end. */
function levels(root: Branch | undefined): TreeInput {
  const queue: (Branch | undefined)[] = [root];
  const values: TreeInput = [];
  for (const node of queue) {
    values.push(node?.val ?? null);
    if (node) queue.push(node.left, node.right);
  }
  while (values.at(-1) === null) values.pop();
  return values;
}
