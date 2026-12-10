# Durba Prep: progress

Where the build stands. Updated with each finished piece; details are in the git log.

## Done

- **Visualizer.** Step-through player with play, scrub, speed, full screen, keyboard, editable input
  and a dry-run table made from the same steps.
- **Content checks.** `pnpm test` runs every Python and TypeScript block in the guides, every
  walkthrough against the code shown beside it, and checks internal links.

- **Problem bank.** 436 problems from neetcode-gh/leetcode (Python, TypeScript, Java) plus the 20 Core
  Skills, with lists, filters, search, staged hints and solutions you open one at a time.
- **Progress and town.** Attempts, confidence, stars, notes and sections read are saved to the account.
  Home shows the town, with the next chapter and problem to open.
- **Guides.** All are drafts until you have read them. Finished topics: How to solve interview problems, Complexity analysis, Language toolkit, Arrays and strings, Hashing, Two pointers, Sliding window, Prefix sums, Binary search, Stacks and queues.

## Next

1. Linked lists. Its drawing (`linked-list.tsx`, `list-layout.ts`) and five walkthroughs
   (`reverse-list`, `remove-from-end`, `cycle-start`, `merge-lists`, `lru-cache`) exist and match their
   code, but nobody has looked at them in the browser yet. Still to write: the five chapters, the cheat
   sheet and the practice list.
2. Intervals and sweep line, the last topic of Part 1.
3. Roadmap ([§4.9](REQUIREMENTS.md#49-roadmap-p1)), on the lists we have now.
4. Our own problem list ([§4.2](REQUIREMENTS.md#our-own-list-p1)): the known gaps first, then evidence for
   the first company batch.
5. Spaced review and quizzes. Reviews then show up on the roadmap.
6. Parts 2 to 5 of the guides. Each topic also adds its problems to our list. A company batch runs between
   parts.
7. System design.

Small gaps, when they fit: arrow keys between chapters, j/k between problems, custom lists.

## On their own

In scope, but not part of the list above. Start each one only when you ask for it.

- **Reading without an account** ([§4.10](REQUIREMENTS.md#410-reading-without-an-account-p1-its-own-piece-of-work)).
- **New home page** ([§4.11](REQUIREMENTS.md#411-home-page-p1-its-own-piece-of-work)). Design directions on the canvas first.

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
- A problem's status and confidence come from its attempts, so they can't disagree with the history.
- Sections read while the API is down wait in the browser and are sent the next time it answers.

- The way of working stays as it is: one topic at a time, with checked code and a look at it in the app.
  A review pass over the existing content may come later.
- Solving happens on LeetCode. There will be no editor or judge.

## Needs you

- Read the draft guides and tell me what is unclear. A guide is marked ready by changing `status` at
  the top of its file.
- Arabic names for the street signs. Only Hashing has one, and the rest need someone who can check them.
- Your solved problems on NeetCode: an export from your logged-in account, if you want them imported.
- Later, company evidence to approve. Unapproved entries are labelled and don't hold up the work.
