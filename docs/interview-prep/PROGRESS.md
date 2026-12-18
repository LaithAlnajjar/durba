# Durba Prep: progress

Where the build stands. Updated with each finished piece; details are in the git log.

## Done

- **Visualizer.** 137 interactive walkthroughs across the algorithm guides, with a step-through player
  supporting play, scrub, speed, full screen, keyboard, editable input, and a dry-run table made from
  the same steps.
- **Content checks.** `pnpm test` runs every Python and TypeScript block in the guides, every
  walkthrough against the code shown beside it, and checks internal links.

- **Problem bank.** 436 problems from neetcode-gh/leetcode (Python, TypeScript, Java) plus the 20 Core
  Skills, with lists, filters, search, staged hints and solutions you open one at a time.
- **Progress.** Attempts, confidence, stars, notes and sections read are saved to the account.
- **Guides.** All are drafts until you have read them. Finished topics: How to solve interview problems, Complexity analysis, Language toolkit, Arrays and strings, Hashing, Two pointers, Sliding window, Prefix sums, Binary search,
  Stacks and queues, Linked lists, Intervals (Parts 0 and 1), Recursion, Binary trees, Binary search trees, Heaps, Tries, Backtracking (Part 2), Graph traversal, Topological sort, Union-Find, Shortest paths, Spanning trees and Euler paths (Part 3), Greedy, Dynamic programming: foundations, Dynamic programming: grids, strings, knapsack, Dynamic programming: advanced states (Part 4), Bit manipulation, Maths and geometry, Segment and Fenwick trees, String algorithms, Advanced graph algorithms (Part 5 and Advanced). Every planned topic is written. Dynamic programming now teaches top-down (recursion with a memo) and bottom-up side by side, with when to pick which.
- **Coverage check.** `packages/content/src/coverage.ts` lists what each of the 43 topics must teach and the heading that teaches it. `pnpm test` fails if a heading disappears. Gaps are in [COVERAGE.md](COVERAGE.md).
- **Roadmap.** `/roadmap` shows every topic, what it builds on, chapters read, problems solved in the
  chosen list, and the next step. A topic opens beside the map with its chapters and staged problems.

- **Our own problem list.** Durba Core (112), Main (291) and Full (397), sorted by our topics. It is the
  default on the problems page and the roadmap. 83 problems that the import lacks have hints, solutions
  and mistakes written by us, with code that `pnpm test` runs. A problem page says why the problem is on
  the list. 119 interview reports cover 18 companies: Amazon, Google and Meta have 11 or more each,
  and Airbnb, TikTok, Nvidia and Databricks still only one or two.
- **Companies.** `/companies` lists 23 companies, beside the problem lists. Five of them (Stripe, Netflix,
  Jane Street, Citadel and Two Sigma) only have notes on how they interview, each with its source. A company page says
  what its interviews are like, what to practise next given what you've solved, and which problems it asked,
  with filters for level, round and time and the reports behind each one. The problems page filters by
  company and shows who asked a problem. Companies are in the search too.
- **Lists of your own.** On a problem page you can put it on a list, such as "Google in March". Your lists are
  offered next to the others when you filter or solve in random order. A list is only a name saved with each
  problem, so it exists as long as a problem is on it.
- **Completed guides.** The end of a guide has "Mark as completed", with an undo. Every part then counts as
  read wherever progress is shown (`litSections` in `shared/progress/chapters.ts`), and its self-test
  questions join the review. What you really read is kept, so undoing brings it back.
- **Random order.** `/problems/random` goes through a list in random order. Only the name, the task and the
  difficulty are shown; the topic, the solutions and your own notes open when you ask. Each list keeps its
  own place, saved to the account. Core Skills are left out, because their names say what to build.
- **What you have done.** At the end of `/review`: problems solved by difficulty, and a window for each day of
  the last half year. No streaks. From there you can download everything saved in your account as JSON.
- **Review and quizzes.** `/review` brings back problems you tried and questions from chapters you read,
  each a little before you would forget it. "Which pattern?" shows a task without its topic and asks what
  you would try. What is due also shows on home and on the roadmap, where it is the first next step.
- **System design.** `/design` is a second track beside the algorithms. 11 topics with 38 chapters: the
  design interview, seven topics for whole systems (goals, requests, data, scaling, caching, queues,
  operations) and three topics for classes (objects, SOLID, testing). 17 practice designs (10 HLD + 7
  LLD): URL shortener, export job service, email notifications, rate limiter (service), nearby places,
  news feed, real-time chat, event ticket booking, distributed task scheduler, and web crawler (HLD);
  deck of cards, parking lot, rate limiter (class), expense splitter (Splitwise), elevator controller,
  vending machine, and limit order book (LLD). Each problem has a clock with a plan, answers you would
  get from the interviewer, a worked design to open stage by stage, and a scorecard (0, 1 or 2 points
  for each thing) saved to the account. The code in it runs in the tests, and the SQL was run on
  Postgres by hand.
- **Home page.** Visitors see a landing page that follows one problem, the rain between the roofs, with a
  walkthrough they can step through. Signed in, home shows the chapter to continue (at the part where you
  stopped), what is due, and one house with a window for each topic. It shows the track you're reading:
  algorithms or system design. The town is gone.
- **Glossary.** `packages/content/src/glossary.ts` has the words that come back in many guides. The first use of one
  in a chapter is underlined and explains itself. All of them are at `/learn/glossary` and in the search.
- **Notes in the guides.** Select words in a guide to highlight them or write a note, and find them again below the
  guide and at `/learn/notes`. A highlight is saved as its words plus the few before them (`quotes.ts`), so it
  survives edits elsewhere in the guide. If its own words change, it stays in the list but isn't coloured.
- **Offline.** A page you have opened can be read again without a connection, and Durba can be added to a phone's
  home screen. `public/sw.js` answers from what `keep-offline.tsx` kept. Nothing personal is kept. What you read
  is saved later, but tries, notes and answers need a connection and say so.
- **Reading without an account** (§4.10). Every page is open. Where something would be saved, one line says
  "Sign in to save your progress", and signing in brings you back to the same page. Nothing is kept for
  visitors except their choice of colours, code language and list.
- **Sign in and register.** `/register` and `/login` are the front of a house, with the form in its open door.
  The house has 12 windows, and each character of a new password lights one, because it needs 12.
- **Arabic street signs.** Every topic street sign now carries its Arabic name alongside the English title.
- **Deployment & hardening.** Production Docker Compose stack (`infra/compose.prod.yml`) with Caddy
  automatic HTTPS, security headers, nightly verified backups, `scripts/backup-db.sh` and
  `scripts/restore-db.sh`, and a full self-hosting runbook ([deployment.md](../deployment.md)).

## Next

The review of every guide, cheat sheet and design page is done. They were right and needed only small fixes. Two
chapters were missing and are written: live updates (Requests, APIs and state) and feeds (Caching).

Started on 2026-12-12, each in its own session:

1. **Deployment.** Done: production Docker Compose stack, Caddy HTTPS, security hardening, verified
   nightly and on-demand backup/restore scripts, and [deployment.md](../deployment.md) runbook. Only
   choosing a VPS/domain and spinning up the live server remain manual.
2. **Guide coverage.** Done: top-down DP has its own place in DP foundations, and a check per topic lists the
   ideas a guide must teach. All 363 concepts across 43 topics are now taught (0 thin, 0 missing in
   [COVERAGE.md](COVERAGE.md)), with all guides, cheat sheets, practice lists, glossary and walkthroughs audited.
3. **Design.** Done: richer houses, home page, navbar, arched-window logo mark, and regenerated PWA/Apple PNG icons.
4. **Repository.** Public-repo audit done ([public-repo-audit.md](../public-repo-audit.md)): zero secrets in git history, third-party font & library notices added, and manual checklist ready before flipping public.

After deployment: importing NeetCode progress (R5), the only requirement in scope that isn't built. It needs a
real export to build against.

Later: more company research, once new reports appear. Airbnb, TikTok, Nvidia and Databricks have one or two
each. Their recent public posts were searched again in December 2026 and only name topics, not problems.

## Decisions

- Registering takes an email and a password, nothing else, and signs you in. Emails are not confirmed and a
  forgotten password can't be reset by email, because the app sends no email yet. `pnpm user:create` resets one.

- Visitors get the landing page at `/` through a rewrite in `proxy.ts` (the page is `/welcome`), so both
  versions of home stay static. "Start learning" opens the first guide.
- Pages are static and the same for everyone, so `proxy.ts` keeps a cookie that only says someone is signed
  in. A script in `<head>` turns a missing one into `data-visitor` before anything is drawn. Use the `visitor:`
  variant to show or hide something for visitors, and `state === 'visitor'` from `useProgress` in code. The
  API never trusts the cookie.
- Visitors can play "Which pattern?" with every topic, and score a design without saving it. Random order needs
  an account, because it is about keeping your place.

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

- Our list lives in `packages/content/problems/durba.ts`, the reports in `packages/content/evidence`, and
  our own write-ups in `packages/content/problems/own`. Reports older than two years stop counting.
- All three batches of the plan (§4.8) are read. Most problems are still on the list for what they teach,
  and the page says so. Public reports about Netflix, Stripe, Airbnb and Databricks rarely name a known
  problem, so more searching won't help much there. Reddit can't be read by our tools, and Glassdoor
  refuses them, so nothing is taken from it, not even from search results. Posts that advertise a question website were left out. LeetCode Discuss posts were
  opened one at a time. The newest posts were found by scrolling the Discuss feed by hand; its search and
  company filter don't work for reading, and calling its API directly was refused, which fits these rules.

- A problem's place on a company page comes from how often and how recently it was asked: a report loses two
  thirds of its weight in 18 months, and stops counting after two years. The plan mixes two asked problems
  with one Core problem from a topic the company asks and you haven't half finished
  (`features/companies/plan-rules.ts`). Level and round are only filled in when the report says them.
  Reported problems that aren't in our bank link to LeetCode.

- Roadmap: a topic is done when its chapters are read and its problems in the chosen list are solved. The
  map is placed by hand (`places.ts`), and tests check that it matches the curriculum.

- Review has its own small schedule instead of SM-2 or FSRS (`shared/progress/schedule.ts`). The wait
  grows with how sure you were and with the days that really passed, and a failure starts it again.
  Due dates are worked out from the history and never stored.
- A question is named by its own words. Rewording one makes it new again.

- System design has its own page and is not on the roadmap. Its drawings are data in
  `packages/content/diagrams`, so they all look alike, work in both themes and fit a phone. The plan for
  each interview and the scorecard live in one place (`design-interview.ts`) and are used by the guides
  and the practice pages. The clock waits in the browser until a try is saved.

## Needs you

- Read the draft guides and tell me what is unclear. A guide is marked ready by changing `status` at
  the top of its file.
- Your solved problems on NeetCode: an export from your logged-in account, once the app is deployed.
- A host and a domain: choose from the deployment research, then create the accounts and pay yourself.
- Before opening it to other people: the unchecked list in the [identity](../brand/identity.md).
- Interview reports to approve: 119 in `packages/content/evidence/reports.ts`, each with its link. Set
  `reviewed: true` on the ones you agree with. Until then they are labelled "Not reviewed yet". The notes
  on how each company interviews are in `companies.ts` beside it, also with links.
