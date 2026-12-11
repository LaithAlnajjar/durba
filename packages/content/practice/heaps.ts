import type { TopicPractice } from '../src/practice';

export const heaps: TopicPractice = {
  topic: 'heaps',
  stages: [
    {
      title: 'Use a heap',
      problems: [
        {
          slug: 'last-stone-weight',
          lesson: 'Take the two largest, again and again',
          must: true,
          summary:
            'Smash the two heaviest stones together, again and again. Equal ones disappear, otherwise the difference stays. Return the weight of the last stone, or 0.',
          example: { input: 'stones = [2, 7, 4, 1, 8, 1]', output: '1' },
          chapter: 'how-a-heap-works',
        },
        {
          slug: 'design-heap',
          lesson: 'Climb after adding, sink after taking',
          chapter: 'how-a-heap-works',
          visualizer: 'heap-push',
        },
      ],
    },
    {
      title: 'The best k',
      problems: [
        {
          slug: 'kth-largest-element-in-a-stream',
          lesson: 'Keep the best k and look at the weakest',
          must: true,
          summary: 'Numbers are added one at a time. After each, return the `k`-th largest so far.',
          example: {
            input: 'k = 3, nums = [4, 9, 2], then add(7), add(5), add(8)',
            output: '4, 5, 7',
          },
          chapter: 'top-k',
        },
        {
          slug: 'kth-largest-element-in-an-array',
          lesson: 'A heap of k, or one half of quicksort',
          must: true,
          summary: 'Return the `k`-th largest number of an unsorted list, counting repeats.',
          example: { input: 'nums = [4, 9, 2, 7, 5, 8, 1], k = 3', output: '7' },
          chapter: 'top-k',
          visualizer: 'k-largest',
        },
        {
          slug: 'k-closest-points-to-origin',
          lesson: 'Throw out the worst when there are more than k',
          must: true,
          summary: 'Return the `k` points closest to `(0, 0)`, in any order.',
          example: {
            input: 'points = [[3, 3], [5, -1], [-2, 4], [1, 0]], k = 2',
            output: '[[3, 3], [1, 0]]',
          },
          chapter: 'top-k',
        },
        {
          slug: 'top-k-frequent-words',
          lesson: 'Ties turn the order inside the heap around',
          chapter: 'top-k',
        },
        {
          slug: 'maximum-subsequence-score',
          lesson: 'Fix the smallest multiplier and keep the best k sums',
          summary:
            'Choose `k` positions. The score is the sum of `nums1` there, times the smallest of `nums2` there. Return the best score.',
          example: {
            input: 'nums1 = [1, 3, 3, 2], nums2 = [2, 1, 3, 4], k = 3',
            output: '12',
            why: 'Positions 0, 2 and 3: (1 + 3 + 2) * 2.',
          },
          chapter: 'top-k',
        },
      ],
    },
    {
      title: 'Merge',
      problems: [
        {
          slug: 'find-k-pairs-with-smallest-sums',
          lesson: 'Sums can be sorted lists that nobody wrote down',
          chapter: 'merging-k-lists',
        },
        {
          slug: 'design-twitter',
          lesson: 'Merge several recent lists, but only as far as you need',
          summary:
            'Build a small social network: post, follow, unfollow, and return the 10 newest posts of a person and everyone they follow.',
          example: {
            input: 'postTweet(1, 5), getNewsFeed(1), follow(1, 2), postTweet(2, 6), getNewsFeed(1)',
            output: '[5], [6, 5]',
          },
          chapter: 'merging-k-lists',
        },
        {
          slug: 'smallest-range-covering-elements-from-k-lists',
          lesson: 'Only replacing the smallest can help',
          chapter: 'merging-k-lists',
          visualizer: 'merge-k-lists',
        },
      ],
    },
    {
      title: 'Two heaps',
      problems: [
        {
          slug: 'find-median-from-data-stream',
          lesson: 'Two heaps that meet in the middle',
          must: true,
          summary: 'Numbers are added one at a time. Return the median of all numbers so far.',
          example: {
            input: 'addNum(5), addNum(2), findMedian(), addNum(8), findMedian()',
            output: '3.5, 5',
          },
          chapter: 'two-heaps',
          visualizer: 'running-median',
        },
        {
          slug: 'ipo',
          lesson: 'Move what you can afford from one heap to the other',
          summary:
            'Each project needs some capital to start and adds a profit. Finish at most `k`, one after the other, and return the largest capital you can reach.',
          example: {
            input: 'k = 2, w = 0, profits = [1, 2, 3], capital = [0, 1, 1]',
            output: '4',
          },
          chapter: 'two-heaps',
        },
      ],
    },
    {
      title: 'Who is next?',
      problems: [
        {
          slug: 'task-scheduler',
          lesson: 'The most frequent task sets the rhythm',
          must: true,
          summary:
            'Each task takes one unit of time, and between two of the same kind at least `n` units must pass. Return the shortest total time.',
          example: { input: 'tasks = ["A", "A", "A", "B", "B", "C"], n = 2', output: '7' },
          chapter: 'scheduling',
          visualizer: 'run-tasks',
        },
        {
          slug: 'reorganize-string',
          lesson: 'Use the most common letter, then let it rest',
          summary:
            'Rearrange the letters so that no two equal ones are neighbours, or return an empty text if that’s impossible.',
          example: { input: 's = "aab"', output: '"aba"' },
          chapter: 'scheduling',
        },
        {
          slug: 'single-threaded-cpu',
          lesson: 'One order for arriving, another for choosing',
          summary:
            'Each task has an arrival time and a length. A free processor takes the shortest one that has arrived, and the smaller number if two are equal. Return the order.',
          example: { input: 'tasks = [[1, 2], [2, 4], [3, 2], [4, 1]]', output: '[0, 2, 3, 1]' },
          chapter: 'scheduling',
        },
        {
          slug: 'process-tasks-using-servers',
          lesson: 'Free and busy machines in two heaps',
          summary:
            'Task `j` arrives at second `j`. Give it to the free server with the smallest weight, then the smallest number, or wait until one is free. Return the server of each task.',
          example: {
            input: 'servers = [3, 3, 2], tasks = [1, 2, 3, 2, 1, 2]',
            output: '[2, 2, 0, 2, 1, 2]',
          },
          chapter: 'scheduling',
        },
      ],
    },
  ],
};
