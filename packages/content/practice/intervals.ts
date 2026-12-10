import type { TopicPractice } from '../src/practice';

export const intervals: TopicPractice = {
  topic: 'intervals',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'meeting-rooms',
          lesson: 'Sorted by start, only neighbours can clash',
          must: true,
          summary: 'Decide whether one person can attend all meetings.',
          example: {
            input: 'intervals = [[5, 8], [1, 4], [8, 9]]',
            output: 'true',
            why: 'One ends at 8 and the next starts at 8, which is fine.',
          },
          chapter: 'counting-overlaps',
        },
        {
          slug: 'merge-intervals',
          lesson: 'Compare only with the last merged one',
          must: true,
          summary: 'Join all ranges that overlap or touch.',
          example: {
            input: 'intervals = [[8, 10], [1, 4], [3, 6]]',
            output: '[[1, 6], [8, 10]]',
          },
          chapter: 'merge-and-insert',
          visualizer: 'merge-intervals',
        },
        {
          slug: 'insert-interval',
          lesson: 'Before, overlapping, after',
          must: true,
          summary: 'Add one range to a sorted list of separate ranges, and merge where needed.',
          example: {
            input: 'intervals = [[1, 2], [4, 6], [7, 9], [12, 15]], newInterval = [5, 8]',
            output: '[[1, 2], [4, 9], [12, 15]]',
          },
          chapter: 'merge-and-insert',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'non-overlapping-intervals',
          lesson: 'Keep what ends first',
          must: true,
          summary: 'Return the fewest ranges you have to remove so that the rest don’t overlap.',
          example: {
            input: 'intervals = [[1, 9], [2, 4], [3, 6], [4, 7], [8, 11]]',
            output: '2',
            why: 'Keep 2–4, 4–7 and 8–11.',
          },
          chapter: 'counting-overlaps',
          visualizer: 'fewest-removals',
        },
        {
          slug: 'meeting-rooms-ii',
          lesson: 'Walk through starts and ends, and count',
          must: true,
          summary: 'Return the fewest rooms with which all meetings can take place.',
          example: {
            input: 'intervals = [[1, 5], [2, 4], [3, 8], [5, 9]]',
            output: '3',
            why: 'At 3, three meetings are running.',
          },
          chapter: 'sweep-events',
          visualizer: 'rooms-needed',
        },
        {
          slug: 'remove-covered-intervals',
          lesson: 'Sort by start, and the longer one first',
          summary:
            'Remove every range that lies completely inside another. Return how many are left.',
          example: {
            input: 'intervals = [[1, 4], [3, 6], [2, 8]]',
            output: '2',
            why: '3–6 lies inside 2–8.',
          },
          chapter: 'merge-and-insert',
        },
        {
          slug: 'interval-list-intersections',
          lesson: 'Two sorted lists, and the one that ends first moves on',
          must: true,
          chapter: 'merge-and-insert',
        },
        {
          slug: 'minimum-number-of-arrows-to-burst-balloons',
          lesson: 'The same choice as before, seen as points instead of removals',
          chapter: 'counting-overlaps',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'minimum-interval-to-include-each-query',
          lesson: 'Let the questions join the sweep',
          summary:
            'For each query, return the length of the shortest range that contains it, or -1.',
          example: {
            input: 'intervals = [[1, 4], [2, 4], [3, 6]], queries = [2, 5, 7]',
            output: '[3, 4, -1]',
            why: '2–4 contains three whole numbers, so its length is 3.',
          },
          chapter: 'sweep-events',
        },
        {
          slug: 'meeting-rooms-iii',
          lesson: 'One heap for free rooms, one for busy ones',
          summary:
            'Meetings take the free room with the lowest number. If all are busy, they wait for the first to become free and keep their length. Return the room that held the most meetings.',
          example: {
            input: 'n = 2, meetings = [[0, 10], [1, 5], [2, 7], [3, 4]]',
            output: '0',
            why: 'Both rooms end up with two meetings, and the lower number wins.',
          },
          chapter: 'sweep-events',
        },
        {
          slug: 'the-skyline-problem',
          lesson: 'A sweep that always needs the highest open building',
          chapter: 'sweep-events',
        },
      ],
    },
  ],
};
