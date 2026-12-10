import type { TopicPractice } from '../src/practice';

export const binaryTrees: TopicPractice = {
  topic: 'binary-trees',
  stages: [
    {
      title: 'Walking a tree',
      problems: [
        {
          slug: 'invert-binary-tree',
          lesson: 'Do one small thing at each node and trust the rest',
          must: true,
          summary: 'Mirror a binary tree, so that left and right are swapped everywhere.',
          example: { input: 'root = [4, 2, 6, 1, 3]', output: '[4, 6, 2, null, null, 3, 1]' },
          chapter: 'depth-first-orders',
        },
        {
          slug: 'maximum-depth-of-binary-tree',
          lesson: 'Each side answers, and the parent combines',
          must: true,
          summary: 'Return the number of levels in a binary tree.',
          example: { input: 'root = [4, 2, 6, 1, null, null, 7]', output: '3' },
          chapter: 'depth-first-orders',
        },
        {
          slug: 'same-tree',
          lesson: 'Walk two trees at the same time',
          must: true,
          summary: 'Decide whether two binary trees have the same shape and the same values.',
          example: { input: 'p = [1, 2], q = [1, null, 2]', output: 'false' },
          chapter: 'depth-first-orders',
        },
        {
          slug: 'symmetric-tree',
          lesson: 'Two walkers that mirror each other',
          summary: 'Decide whether the left half of a tree is the mirror image of the right half.',
          example: { input: 'root = [1, 2, 2, 3, null, null, 3]', output: 'true' },
          chapter: 'depth-first-orders',
        },
        {
          slug: 'binary-tree-inorder-traversal',
          lesson: 'The recursion written with your own stack',
          summary: 'Return the values in inorder: left side, node, right side.',
          example: { input: 'root = [4, 2, 6, 1, 3]', output: '[1, 2, 3, 4, 6]' },
          chapter: 'depth-first-orders',
          visualizer: 'tree-orders',
        },
      ],
    },
    {
      title: 'Level by level',
      problems: [
        {
          slug: 'binary-tree-level-order-traversal',
          lesson: 'Count the queue before you empty it',
          must: true,
          summary: 'Return the values grouped by level, from the top and from left to right.',
          example: { input: 'root = [5, 3, 8, 1, null, 7, 9]', output: '[[5], [3, 8], [1, 7, 9]]' },
          chapter: 'level-order',
          visualizer: 'level-order',
        },
        {
          slug: 'binary-tree-right-side-view',
          lesson: 'The last one on each level',
          must: true,
          summary:
            'Looking at the tree from the right, return the values you see from top to bottom.',
          example: { input: 'root = [1, 2, 3, 4]', output: '[1, 3, 4]' },
          chapter: 'level-order',
        },
        {
          slug: 'binary-tree-zigzag-level-order-traversal',
          lesson: 'Keep the walk the same and change how you write it down',
          summary:
            'Return the levels, the first from left to right, the next from right to left, and so on.',
          example: { input: 'root = [5, 3, 8, 1, null, 7, 9]', output: '[[5], [8, 3], [1, 7, 9]]' },
          chapter: 'level-order',
        },
        {
          slug: 'nested-list-weight-sum-ii',
          lesson: 'Add the running sum once per level, and the weights appear by themselves',
          chapter: 'level-order',
        },
        {
          slug: 'populating-next-right-pointers-in-each-node',
          lesson: 'Use the links of one level to build the next',
          summary:
            'In a full binary tree, let the `next` of each node point to its right neighbour on the same level.',
          example: {
            input: 'root = [1, 2, 3, 4, 5, 6, 7]',
            output: '[1, #, 2, 3, #, 4, 5, 6, 7, #]',
            why: 'A # marks the end of a level.',
          },
          chapter: 'level-order',
        },
        {
          slug: 'binary-tree-vertical-order-traversal',
          lesson: 'Give every node a column while you go level by level',
          chapter: 'level-order',
        },
        {
          slug: 'maximum-width-of-binary-tree',
          lesson: 'Number the places, the empty ones too',
          summary:
            'Return the width of the widest level, from its first to its last node, gaps included.',
          example: {
            input: 'root = [1, 2, 3, 4, null, null, 5]',
            output: '4',
            why: 'Between 4 and 5 there are two empty places.',
          },
          chapter: 'level-order',
        },
      ],
    },
    {
      title: 'Up or down',
      problems: [
        {
          slug: 'balanced-binary-tree',
          lesson: 'Send back the height and the verdict together',
          must: true,
          summary: 'Decide whether the two sides of every node differ in height by at most one.',
          example: { input: 'root = [1, 2, null, 3]', output: 'false' },
          chapter: 'top-down-and-bottom-up',
        },
        {
          slug: 'find-leaves-of-binary-tree',
          lesson: 'The height says in which round a node becomes a leaf',
          chapter: 'top-down-and-bottom-up',
        },
        {
          slug: 'count-good-nodes-in-binary-tree',
          lesson: 'Carry the largest value seen so far',
          must: true,
          summary: 'Count the nodes that have no larger value above them on the way to the root.',
          example: { input: 'root = [3, 1, 4, 3, null, 1, 5]', output: '4' },
          chapter: 'top-down-and-bottom-up',
        },
        {
          slug: 'subtree-of-another-tree',
          lesson: 'One recursion that starts another',
          summary:
            'Decide whether the second tree occurs in the first, as a node with everything below it.',
          example: { input: 'root = [3, 4, 5, 1, 2], subRoot = [4, 1, 2]', output: 'true' },
          chapter: 'top-down-and-bottom-up',
        },
        {
          slug: 'delete-leaves-with-a-given-value',
          lesson: 'Children first, because a parent can become a leaf',
          summary:
            'Remove all leaves with the value `target`, again and again, until no such leaf is left.',
          example: {
            input: 'root = [1, 2, 3, 2, null, 2, 4], target = 2',
            output: '[1, null, 3, null, 4]',
          },
          chapter: 'top-down-and-bottom-up',
        },
      ],
    },
    {
      title: 'Paths',
      problems: [
        {
          slug: 'path-sum',
          lesson: 'Carry what is still needed on the way down',
          summary: 'Decide whether some path from the root to a leaf adds up to `targetSum`.',
          example: { input: 'root = [5, 3, 8, 4, null, 1], targetSum = 12', output: 'true' },
          chapter: 'paths',
        },
        {
          slug: 'sum-root-to-leaf-numbers',
          lesson: 'Build a value on the way down',
          summary: 'Each path from the root to a leaf spells a number. Return the sum of them all.',
          example: { input: 'root = [1, 2, 3]', output: '25', why: '12 + 13.' },
          chapter: 'paths',
        },
        {
          slug: 'diameter-of-binary-tree',
          lesson: 'The best answer at a node is not what it returns',
          must: true,
          summary: 'Return the number of steps on the longest path between any two nodes.',
          example: { input: 'root = [1, 2, 3, 4, 5, null, null, 6, null, null, 7]', output: '4' },
          chapter: 'paths',
          visualizer: 'tree-diameter',
        },
        {
          slug: 'path-sum-iii',
          lesson: 'Running totals and a map, along one branch',
          chapter: 'paths',
          visualizer: 'paths-with-sum',
        },
        {
          slug: 'binary-tree-maximum-path-sum',
          lesson: 'A branch that loses points is better left out',
          must: true,
          summary:
            'Return the largest sum of a path between any two nodes. A path has at least one node.',
          example: { input: 'root = [-10, 9, 20, null, null, 15, 7]', output: '42' },
          chapter: 'paths',
        },
      ],
    },
    {
      title: 'Meeting points and shapes',
      problems: [
        {
          slug: 'lowest-common-ancestor-of-a-binary-tree',
          lesson: 'The first node that hears back from both sides',
          must: true,
          chapter: 'lowest-common-ancestor',
          visualizer: 'lowest-common-ancestor',
        },
        {
          slug: 'all-nodes-distance-k-in-binary-tree',
          lesson: 'Add the way up, and a tree becomes a graph',
          chapter: 'lowest-common-ancestor',
        },
        {
          slug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
          lesson: 'One order gives the root, the other the split',
          must: true,
          summary: 'Rebuild a binary tree from its preorder and its inorder. All values differ.',
          example: {
            input: 'preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]',
            output: '[3, 9, 20, null, null, 15, 7]',
          },
          chapter: 'building-and-serialising',
          visualizer: 'build-tree',
        },
        {
          slug: 'serialize-and-deserialize-binary-tree',
          lesson: 'Write down the gaps and one order is enough',
          must: true,
          summary: 'Turn a binary tree into text, and turn that text back into the same tree.',
          example: { input: 'root = [1, 2, 3, null, null, 4]', output: '[1, 2, 3, null, null, 4]' },
          chapter: 'building-and-serialising',
        },
        {
          slug: 'flatten-binary-tree-to-linked-list',
          lesson: 'Change the tree while you walk it, in the safe order',
          chapter: 'building-and-serialising',
        },
        {
          slug: 'find-duplicate-subtrees',
          lesson: 'A subtree can be turned into a key',
          summary: 'Return one root for each subtree that occurs more than once.',
          example: {
            input: 'root = [1, 2, 3, 4, null, 2, 4, null, null, 4]',
            output: '[[2, 4], [4]]',
          },
          chapter: 'building-and-serialising',
        },
      ],
    },
  ],
};
