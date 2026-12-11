import type { Problem } from '../src/problems';

/** Problems that companies asked and our bank doesn't have. Their names only; they link to LeetCode. */
export const otherProblems: Record<string, Pick<Problem, 'title' | 'difficulty'>> = {
  'bulb-switcher': { title: 'Bulb Switcher', difficulty: 'Medium' },
  'design-a-text-editor': { title: 'Design a Text Editor', difficulty: 'Hard' },
  'design-tic-tac-toe': { title: 'Design Tic-Tac-Toe', difficulty: 'Medium' },
  'even-odd-tree': { title: 'Even Odd Tree', difficulty: 'Medium' },
  'find-smallest-common-element-in-all-rows': {
    title: 'Find Smallest Common Element in All Rows',
    difficulty: 'Medium',
  },
  'first-unique-number': { title: 'First Unique Number', difficulty: 'Medium' },
  'invalid-transactions': { title: 'Invalid Transactions', difficulty: 'Medium' },
  'leftmost-column-with-at-least-a-one': {
    title: 'Leftmost Column with at Least a One',
    difficulty: 'Medium',
  },
  'max-stack': { title: 'Max Stack', difficulty: 'Hard' },
  'maximize-distance-to-closest-person': {
    title: 'Maximize Distance to Closest Person',
    difficulty: 'Medium',
  },
  'maximum-candies-you-can-get-from-boxes': {
    title: 'Maximum Candies You Can Get from Boxes',
    difficulty: 'Hard',
  },
  'maximum-good-subarray-sum': { title: 'Maximum Good Subarray Sum', difficulty: 'Medium' },
  'minimum-area-rectangle-ii': { title: 'Minimum Area Rectangle II', difficulty: 'Medium' },
  'nested-list-weight-sum': { title: 'Nested List Weight Sum', difficulty: 'Medium' },
  'optimal-account-balancing': { title: 'Optimal Account Balancing', difficulty: 'Hard' },
  'separate-squares-i': { title: 'Separate Squares I', difficulty: 'Medium' },
  'separate-squares-ii': { title: 'Separate Squares II', difficulty: 'Hard' },
  'shortest-way-to-form-string': { title: 'Shortest Way to Form String', difficulty: 'Medium' },
  'stepping-numbers': { title: 'Stepping Numbers', difficulty: 'Medium' },
  'substring-with-concatenation-of-all-words': {
    title: 'Substring with Concatenation of All Words',
    difficulty: 'Hard',
  },
};
