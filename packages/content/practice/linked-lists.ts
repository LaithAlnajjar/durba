import type { TopicPractice } from '../src/practice';

export const linkedLists: TopicPractice = {
  topic: 'linked-lists',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'reverse-linked-list',
          lesson: 'Save, turn, step, step',
          must: true,
          summary: 'Reverse a linked list and return its new first node.',
          example: { input: 'head = [3, 7, 1, 5]', output: '[5, 1, 7, 3]' },
          chapter: 'reversal',
          visualizer: 'reverse-list',
        },
        {
          slug: 'merge-two-sorted-lists',
          lesson: 'A dummy, a tail, and one arrow for the rest',
          must: true,
          summary: 'Join two sorted lists into one sorted list by relinking their nodes.',
          example: {
            input: 'list1 = [1, 4, 7], list2 = [2, 3, 8, 9]',
            output: '[1, 2, 3, 4, 7, 8, 9]',
          },
          chapter: 'merging',
          visualizer: 'merge-lists',
        },
        {
          slug: 'linked-list-cycle',
          lesson: 'In a circle, the fast one can’t miss the slow one',
          must: true,
          summary:
            'Decide whether following the arrows of a list ever leads back to a node you have seen.',
          example: {
            input: 'nodes 1, 2, 3, 4, where 4 points back to 2',
            output: 'true',
          },
          chapter: 'fast-and-slow-pointers',
          visualizer: 'cycle-start',
        },
        {
          slug: 'middle-of-the-linked-list',
          lesson: 'Half the speed, half the way',
          summary: 'Return the middle node of a list. If there are two, return the second.',
          example: {
            input: 'head = [1, 2, 3, 4]',
            output: '[3, 4]',
            why: 'The list from the second middle on.',
          },
          chapter: 'fast-and-slow-pointers',
        },
        {
          slug: 'remove-linked-list-elements',
          lesson: 'A dummy makes the head ordinary',
          summary: 'Remove all nodes that hold a certain value.',
          example: { input: 'head = [7, 7, 1, 7, 2], val = 7', output: '[1, 2]' },
          chapter: 'dummy-nodes',
        },
        {
          slug: 'design-singly-linked-list',
          lesson: 'Walk, attach and remove in your own class',
          summary:
            'Build a linked list with a class of your own: read a position, add at the front or the end, remove a position, and return all values.',
          example: {
            input: 'add 2 at the end, add 1 at the front, get all values',
            output: '[1, 2]',
          },
          chapter: 'dummy-nodes',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'remove-nth-node-from-end-of-list',
          lesson: 'Two pointers with a fixed gap',
          must: true,
          summary: 'Remove the n-th node counted from the end, in one pass.',
          example: {
            input: 'head = [4, 8, 2, 9, 6], n = 2',
            output: '[4, 8, 2, 6]',
            why: '9 is second from the end.',
          },
          chapter: 'dummy-nodes',
          visualizer: 'remove-from-end',
        },
        {
          slug: 'reorder-list',
          lesson: 'Middle, reverse and merge in one problem',
          must: true,
          summary: 'Rearrange a list in place to first, last, second, second last, and so on.',
          example: { input: 'head = [1, 2, 3, 4, 5]', output: '[1, 5, 2, 4, 3]' },
          chapter: 'merging',
        },
        {
          slug: 'add-two-numbers',
          lesson: 'Loop while anything is left, the carry included',
          must: true,
          summary:
            'Two numbers are stored with one digit per node, last digit first. Return their sum in the same form.',
          example: {
            input: 'l1 = [2, 4, 3], l2 = [5, 6, 4]',
            output: '[7, 0, 8]',
            why: '342 + 465 = 807.',
          },
          chapter: 'merging',
        },
        {
          slug: 'copy-list-with-random-pointer',
          lesson: 'A map from each original to its copy',
          must: true,
          summary:
            'Each node has a second arrow to any node, or to nothing. Make a complete copy that shares no node with the original.',
          example: {
            input: 'nodes 7 and 3, whose second arrows point to each other',
            output: 'two new nodes with the same arrows',
          },
          chapter: 'lru-cache',
        },
        {
          slug: 'find-the-duplicate-number',
          lesson: 'An array can be read as a linked list',
          must: true,
          summary:
            'A list of n + 1 numbers holds only values from 1 to n, and one of them repeats. Find it without changing the list and with constant memory.',
          example: { input: 'nums = [1, 3, 4, 2, 2]', output: '2' },
          chapter: 'fast-and-slow-pointers',
        },
        {
          slug: 'reverse-linked-list-ii',
          lesson: 'Reverse a part and close two seams',
          summary:
            'Reverse the nodes between two positions, counted from 1, and leave the others as they are.',
          example: {
            input: 'head = [1, 2, 3, 4, 5], left = 2, right = 4',
            output: '[1, 4, 3, 2, 5]',
          },
          chapter: 'reversal',
        },
        {
          slug: 'palindrome-linked-list',
          lesson: 'Reverse the back half and compare',
          summary:
            'Decide whether a list reads the same from both ends, with constant memory if you can.',
          example: { input: 'head = [1, 2, 2, 1]', output: 'true' },
          chapter: 'merging',
        },
        {
          slug: 'lru-cache',
          lesson: 'The map finds, the list orders',
          must: true,
          summary:
            'Build a store with a fixed number of places. When it is full, it throws out whatever hasn’t been used for the longest time. Reading and writing take constant time.',
          example: {
            input: '2 places: put 1, put 2, get 1, put 3, get 2',
            output: '-1',
            why: 'Reading 1 made 2 the oldest, so 3 replaced it.',
          },
          chapter: 'lru-cache',
          visualizer: 'lru-cache',
        },
        {
          slug: 'linked-list-cycle-ii',
          lesson: 'Why the two walkers meet at the entrance',
          chapter: 'fast-and-slow-pointers',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'reverse-nodes-in-k-group',
          lesson: 'Look ahead, reverse, close the seams, repeat',
          must: true,
          summary:
            'Reverse every group of k nodes. If fewer than k are left at the end, they keep their order.',
          example: { input: 'head = [1, 2, 3, 4, 5], k = 2', output: '[2, 1, 4, 3, 5]' },
          chapter: 'reversal',
        },
        {
          slug: 'merge-k-sorted-lists',
          lesson: 'Merge in pairs across log k rounds, or use a heap of k fronts',
          must: true,
          summary: 'Join any number of sorted lists into one sorted list.',
          example: {
            input: 'lists = [[1, 4, 5], [1, 3, 4], [2, 6]]',
            output: '[1, 1, 2, 3, 4, 4, 5, 6]',
          },
          chapter: 'merging',
        },
        {
          slug: 'lfu-cache',
          lesson: 'One list for each count',
          summary:
            'Like the LRU cache, but it throws out the entry used least often. Among equals, the one not used for the longest time goes.',
          example: {
            input: '2 places: put 1, put 2, get 1, put 3, get 2',
            output: '-1',
            why: '1 has been used more often than 2.',
          },
          chapter: 'lru-cache',
        },
      ],
    },
  ],
};
