import type { TopicPractice } from '../src/practice';

export const tries: TopicPractice = {
  topic: 'tries',
  stages: [
    {
      title: 'Beginnings',
      problems: [
        {
          slug: 'implement-trie-prefix-tree',
          lesson: 'Words share the path of their common start',
          must: true,
          summary:
            'Build a collection of words with `insert`, `search` for a whole word, and `startsWith` for a beginning.',
          example: {
            input: 'insert("care"), search("car"), startsWith("car"), insert("car"), search("car")',
            output: 'false, true, true',
          },
          chapter: 'insert-and-search',
          visualizer: 'trie-insert',
        },
        {
          slug: 'search-suggestions-system',
          lesson: 'Walk down one letter at a time and keep three words',
          must: true,
          summary:
            'After each letter of `searchWord`, suggest up to three products that begin with what was typed, in alphabetical order.',
          example: {
            input: 'products = ["care", "cat", "car", "cart"], searchWord = "cat"',
            output: '[["car", "care", "cart"], ["car", "care", "cart"], ["cat"]]',
          },
          chapter: 'insert-and-search',
        },
        {
          slug: 'extra-characters-in-a-string',
          lesson: 'A trie answers the questions of a table',
          summary:
            'Cut a text into words from a dictionary, without overlaps. Return the smallest number of letters left over.',
          example: {
            input: 's = "leetscode", dictionary = ["leet", "code", "leetcode"]',
            output: '1',
          },
          chapter: 'insert-and-search',
        },
      ],
    },
    {
      title: 'Walks that split',
      problems: [
        {
          slug: 'design-add-and-search-words-data-structure',
          lesson: 'A wildcard means trying every branch',
          must: true,
          summary:
            'Store words, and search with patterns in which a dot stands for any one letter.',
          example: {
            input: 'addWord("bad"), addWord("ban"), search("dad"), search(".ad"), search("b..")',
            output: 'false, true, true',
          },
          chapter: 'wildcards',
          visualizer: 'trie-wildcard',
        },
        {
          slug: 'word-search-ii',
          lesson: 'Look for all the words in a single walk',
          must: true,
          summary:
            'Return the words you can spell on a board by moving up, down, left and right, using each square once per word.',
          example: {
            input:
              'board = [["c", "a", "t"], ["o", "r", "s"], ["d", "e", "n"]], words = ["cat", "care", "cod", "cup"]',
            output: '["cat", "care", "cod"]',
          },
          chapter: 'tries-on-a-grid',
          visualizer: 'words-on-grid',
        },
      ],
    },
  ],
};
