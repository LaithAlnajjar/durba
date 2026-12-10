# Durba Prep: progress

Where the build stands. Updated with each finished piece; details are in the git log.

## Done

- **Visualizer.** Step-through player with play, scrub, speed, full screen, keyboard, editable input
  and a dry-run table made from the same steps.
- **Content checks.** `pnpm test` runs every Python and TypeScript block in the guides, every
  walkthrough against the code shown beside it, and checks internal links.

- **Problem bank.** 436 problems from neetcode-gh/leetcode (Python, TypeScript, Java) plus the 20 Core
  Skills, with lists, filters, search, staged hints and solutions you open one at a time.

## Next

1. Progress and the town home screen.

## Decisions

- Walkthroughs live in `packages/viz/src/algorithms`: one file holds the code shown, the steps and an
  example. Steps are worked out at build time, so a guide loads no algorithm code until you edit the
  input.
- Guide code is checked through hidden blocks marked `check`. Excerpts are marked `fragment` and only
  parsed. Code with neither fails the tests.

- List membership was read from the public neetcode.io/practice pages (names only), so no login was
  needed. The 30 "JavaScript" entries in their data are language exercises without write-ups, so they
  were left out: 436 instead of 450.
- What we write about a problem (summary, example, lesson, walkthrough) lives in
  `packages/content/practice/<topic>.ts`, next to the topic that teaches it. Problems outside those
  lists link to LeetCode for the task.

## Needs you

- Nothing yet.
