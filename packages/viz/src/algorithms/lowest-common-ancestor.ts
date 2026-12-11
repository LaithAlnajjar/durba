import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const lowestCommonAncestor = defineAlgorithm<{ tree: TreeInput; p: number; q: number }>({
  title: 'The first node that hears from both sides',
  python: `
def meeting_point(root: TreeNode | None, p: int, q: int) -> TreeNode | None:
    if root is None:
        return None
    if root.val == p or root.val == q:
        return root  # @self
    left = meeting_point(root.left, p, q)  # @down
    right = meeting_point(root.right, p, q)  # @down
    if left and right:
        return root  # @both
    return left or right  # @pass
`,
  typescript: `
function meetingPoint(root: TreeNode | null, p: number, q: number): TreeNode | null {
  if (root === null) return null;
  if (root.val === p || root.val === q) return root; // @self
  const left = meetingPoint(root.left, p, q); // @down
  const right = meetingPoint(root.right, p, q); // @down
  if (left && right) return root; // @both
  return left ?? right; // @pass
}
`,
  call: {
    python: 'meeting_point(tree_from(tree), p, q).val',
    typescript: 'meetingPoint(treeFrom(tree), p, q)!.val',
  },
  input: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 6, q: 4 },
  alsoCheck: [
    { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 },
    { tree: [1, 2], p: 1, q: 2 },
    { tree: [3, 5, 1, 6, 2, 0, 8], p: 6, q: 8 },
  ],
  refuse: ({ tree, p, q }) => {
    const values = tree.filter((v) => v !== null);
    if (new Set(values).size !== values.length) return 'Every value may appear only once.';
    if (!values.includes(p) || !values.includes(q) || p === q) {
      return 'p and q must be two different values in the tree.';
    }
    return refuseTree(tree);
  },
  legend: { here: 'Being visited', waiting: 'Waiting', lit: 'Finished', found: 'The answer' },
  *run({ tree, p, q }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const notes: Record<string, string> = {};
    const view = () => [{ kind: 'tree' as const, nodes: drawTree(root, tones, notes) }];

    function* find(node: Branch | undefined): Generator<Step, Branch | undefined> {
      if (!node) return undefined;
      tones[node.id] = 'here';
      if (node.val === p || node.val === q) {
        notes[node.id] = `↑ ${node.val}`;
        yield {
          at: 'self',
          say: `${node.val} is one of the two. It reports itself, without looking below.`,
          view: view(),
        };
        tones[node.id] = 'lit';
        return node;
      }
      if (node.left || node.right) {
        yield { at: 'down', say: `${node.val} asks its sides.`, view: view() };
        tones[node.id] = 'waiting';
      }
      const left = yield* find(node.left);
      const right = yield* find(node.right);
      tones[node.id] = 'here';
      if (left && right) {
        tones[node.id] = 'found';
        notes[node.id] = `↑ ${node.val}`;
        yield {
          at: 'both',
          say: `${node.val} hears ${left.val} from the left and ${right.val} from the right. This is where they meet.`,
          view: view(),
        };
        return node;
      }
      const heard = left ?? right;
      notes[node.id] = heard ? `↑ ${heard.val}` : '↑ none';
      yield {
        at: 'pass',
        say: heard
          ? `${node.val} hears ${heard.val} from one side only, and passes it up.`
          : `${node.val} hears nothing, and says so.`,
        view: view(),
      };
      tones[node.id] = 'lit';
      return heard;
    }

    return (yield* find(root))?.val;
  },
});
