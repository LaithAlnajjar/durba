# Interview Prep Module — Requirements

> Repo: **life-tracker**. The platform is named **Durba** ([identity](../brand/identity.md)). This doc covers its first module, interview prep.
> Status: v0.4, 2026-12-12. v0.1 was built from a review of NeetCode (logged-in account), the
> "Leetcode Revision" and "System Design" projects in ChatGPT, and the licences of candidate sources.
> v0.2 adds your answers: the platform framing, the stack, Java, a restructured curriculum, and company-tag research.
> v0.3 adds our own problem list (§4.2), a roadmap (§4.9), reading without an account (§4.10) and a new
> home page (§4.11), and drops the in-app code editor.
> v0.4 brings the doc in line with what was built and decided (review schedule, no streaks, stack layout),
> and moves the NeetCode import after deployment.

---

## 1. Why this exists

**Platform framing.** This is the **first module** of a personal platform that may grow into a
general life-improvement app (other modules later). Interview prep must be built as one module
among many. Its data, routes, and API live under their own namespace, and shared things (auth, UI kit,
progress/review engine, search) live in the platform.

The module is one personal place to **learn and revise** coding-interview DSA (and later system design) by
**reading**. It replaces three things that don't fit together today:

| Today                                                | Problem                                                                                                                                                                                |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ChatGPT "Leetcode Revision" project (23 guide chats) | Excellent content, but trapped in chats. Long chats lag from the amount of markdown. Chapters are split across "continue" turns. No index, no search, and hard to jump between topics. |
| NeetCode (problem lists, progress, solutions)        | Works well, but the step-through visualizations, many solutions, company tags, and courses are behind Pro ($119/yr or $297 lifetime). Not connected to the guides.                     |
| Scattered sources (docs, blogs, YouTube)             | Context switching. The goal is one place to read.                                                                                                                                      |

**User profile** (drives the content defaults):

- Software engineer with real production experience (Node.js, NestJS, PostgreSQL, Docker, microservices, some AWS), targeting junior/mid backend, full-stack, and general SWE roles, FAANG included.
- Prefers **reading** over video (video may come later).
- Learns in **Python first, then TypeScript**, and wants both side by side. **Java** is an optional third language (off by default). No other languages.
- Anyone can register, and anyone can read without an account (§4.10). No social features.

**Success criteria:** For any topic, I can open the app and (1) learn it from first principles, (2) watch the key algorithms step by step, (3) find and track the right practice problems, (4) read solutions with visualizations, and (5) revise quickly from a cheat sheet. Solving happens on LeetCode, one click away. Pages must load instantly no matter how long the content is.

---

## 2. Research findings

### 2.1 NeetCode: what it offers (observed 2026-12-08)

**Navigation:** Courses · Practice · Roadmap · Versus. The Practice sidebar contains: Problems, Company Tagged, Cheatsheets, Quizzes, AI Coding, System Design, Machine Learning, Low Level Design, Databases.

**Practice list page:** list switcher (Core Skills / Blind 75 / NeetCode 150 / 250). Problems are grouped by pattern, and each row shows _status · star · problem · difficulty · solution(video)_. There is a search box, shuffle, reset, a solved counter (Easy/Medium/Hard), and an activity calendar heatmap.

**Problem page (split pane):**

- Left tabs: _Question_ (statement, topic and company tags, hints) · _Solution_ · _Submissions_ · _Discuss_.
- Right: code editor with language picker, Run/Submit, console, NeetBot (AI chat), and AI hint.

**Solution tab structure** (this is the shape to reproduce for every problem):

1. **Prerequisites**: 2–4 concepts, each with a one-line reason.
2. **Approaches 1…N**, from brute force to optimal. Each approach has:
   - **Intuition** (prose)
   - **Algorithm** (numbered steps)
   - **Step-through visualization** (see below)
   - **Code tabs**: Python, Java, C++, JS, C#, Go, Kotlin, Swift, TS, Rust
   - **Time & space complexity**
3. **Common Pitfalls**: named mistakes, each with a wrong/correct code snippet.

**Visualizer anatomy** (the paid feature to rebuild):

- Header: title, "Step k / N", fullscreen, debug, and edit-input buttons.
- Controls: previous · play/pause · next, a speed toggle (0.5x / 1x / 2x), and a scrubber with tick marks.
- An **input panel** (e.g. `nums=[2,7,11,15] target=9`).
- One **panel per variable**, each with the matching widget: array cells with indices, scalar boxes (`i`, `j`, `diff`), hash map (`Empty` → entries). `null` is shown until a variable is assigned.
- A one-sentence **caption per step** ("Initialize empty hash map to store value→index mappings").
- Steps per approach in Two Sum: 5–13.

**Pro feature list:** 200+ videos, 300+ problems in an in-browser editor, written guides, solutions in 8+ languages, NeetBot assistant (with "visual walkthroughs"), AI hints and debugging, company-tagged problems (100+ companies), cloud sync.

**Your progress there:** NeetCode 150 roadmap shows 67/150, with partial progress across Arrays, Two Pointers, Linked List, Trees, Tries, Graphs, Backtracking, Heap, and 1-D DP. → **Import this** (see §4.4).

**Roadmap page (looked at again on 2026-12-10, signed out):** 18 topics in a tree, read from top to
bottom, joined by lines. Each box has a thin progress bar. A switch picks the list (150, 250…), and a
side panel shows solved counts and a calendar. Clicking a topic opens a panel with its problems: status,
star, link, difficulty and solution.

- **Worth keeping:** one screen, one direction, progress visible at a glance, problems one click away.
- **Missing:** it doesn't say what to do next. The "prerequisites" in a topic are paid course lessons. A
  topic's problems are sorted but not staged. The bar counts solved problems only, so something solved
  months ago and forgotten still looks finished.

### 2.2 Your ChatGPT guides: format and inventory

**Inventory (Leetcode Revision project, in study order):**
Complexity Analysis → Arrays → Sorting → Sets → Hash Maps → Binary Search → Prefix Sums → Strings → Stacks → Queues & Deques → Monotonic Stacks → Two Pointers → Sliding Window → Linked Lists → Recursion → BST → Binary Trees → Heaps/Priority Queues → Intervals → Backtracking → Greedy → Tries → Graph Traversal.
Several are unfinished. They stop at "Continue with Chapter N" (e.g. Graph Traversal ch. 2, Backtracking ch. 2, Heaps ch. 3, Binary Trees ch. 4).

Separate **System Design** project: one deep-research chat ("System Design Learning Path"). It contains a 4+2-week HLD/LLD plan, a ranked list of free resources (Hello Interview, Azure Architecture Center, System Design Primer, PostgreSQL docs), an interview time-box framework, and a 0/1/2 self-assessment rubric.

**Your prompt is the content spec.** Every guide uses the same template, and only the topic bullets change:

1. **Core Fundamentals:** mental model, diagrams, costs.
2. **Essential Patterns:** for each pattern: _Intuition · Recognition · State & invariant · Reasoning (brute → better) · Visual walkthrough · Code (Py + TS) · Complexity · Pitfalls_.
3. **Pattern Recognition:** guiding questions, plus a cheat-sheet table (_clue → approach → key insight/invariant → common mistake_), plus counterexamples.
4. **Brute Force → Optimized:** 4–6 problems, each worked as restate → brute → derive → insight/invariant → dry run → code → complexity → transfer.
5. **Challenging Deep Dives:** 2–3 problems.
6. **Templates & Pitfalls:** reusable Py/TS templates, each with when to use it, its invariant, and what changes between problems.
7. **Practice Roadmap:** 15–25 problems in stages (fundamentals → mastery → combos → challenging) with _difficulty · pattern · key lesson · priority_, and **Must Solve** flags.

Each chapter ends with **Key Takeaways · Recognition Checklist · Pitfalls · 2–3 Self-Test Q&A**. The guide ends with a **one-page cheat sheet**. Each guide opens with a **Learning Roadmap** (chapter cards) and a **Quick Reference** table.

**Building blocks seen in the guide output** (all need first-class components):

- KaTeX math (`O(V+E)`, `G=(V,E)`, piecewise definitions)
- Comparison tables (graph representations, queue-operation costs)
- Python/TypeScript paired code blocks; "Plain text" pseudo-code blocks
- Inline diagrams (graphs, mazes, sparse vs dense, frontier queue vs stack)
- **Interactive step widgets** ("Interactive recursive DFS — Step 1 of 10": colour legend _Current / Active ancestor / Finished / Unvisited_, a call-stack panel, a discovery-order line, a caption, a scrubber, Previous/Next/Reset) **always followed by a static dry-run table** for revisiting
- Toggle comparisons ("Mark on push vs. mark on pop")
- Inline assessments ("Reset assessment")
- Callouts: _Interview trap_, _Important Python vs. TypeScript difference_, _Advanced insight_, _Interview default_
- Correctness arguments (soundness / completeness / termination)

### 2.3 Licensing: what can be reused

| Source                                                                                                                  | Licence                                                                            | What it gives us                                                                                                                                                                                                                                                                                                                                                                                                                                             | Use                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **github.com/neetcode-gh/leetcode**                                                                                     | **MIT** (© 2022 neetcode-gh)                                                       | `articles/` = **805 solution write-ups** in the exact format above (prerequisites, approaches, intuition, algorithm, code tabs via `::tabs-start`, complexity, pitfalls). `hints/` = **150 progressive hint files** (recommended complexity + Hint 1..n). `.problemSiteData.json` = **450 problems** with pattern, difficulty, `blind75`/`neetcode150` flags, LeetCode slug, YouTube video id, and per-language availability. Per-language solution folders. | **Import directly**, keeping the MIT notice and attribution. This is the backbone of the problem bank.                                                                                      |
| NeetCode visualizations, course lessons (`neetcode-gh/lesson-data`), site UI                                            | No licence = all rights reserved                                                   | —                                                                                                                                                                                                                                                                                                                                                                                                                                                            | **Do not copy.** Rebuild our own visualizer engine and author our own traces. The algorithms and the _idea_ of a step-through are not protected; their specific code, assets, and text are. |
| LeetCode problem statements                                                                                             | Proprietary                                                                        | —                                                                                                                                                                                                                                                                                                                                                                                                                                                            | **Don't copy statements.** Store a short summary in our own words, our own examples, and a link to leetcode.com.                                                                            |
| algorithm-visualizer/algorithm-visualizer                                                                               | MIT                                                                                | Prior art for a tracer-based visualizer API                                                                                                                                                                                                                                                                                                                                                                                                                  | Reference/inspiration. Code reuse is allowed.                                                                                                                                               |
| cp-algorithms                                                                                                           | CC BY-SA 4.0                                                                       | Rigorous algorithm articles                                                                                                                                                                                                                                                                                                                                                                                                                                  | Read and cite. Adapted text must carry attribution and share-alike.                                                                                                                         |
| Tech Interview Handbook (yangshun)                                                                                      | MIT                                                                                | Interview cheat sheets, study plans, behavioural content, and the Grind 75 / 169 list                                                                                                                                                                                                                                                                                                                                                                        | Reuse with attribution. The list is a cross-check for ours (§4.2).                                                                                                                          |
| LeetCode 75, LeetCode Top Interview 150                                                                                 | Proprietary site                                                                   | Which problems LeetCode itself recommends                                                                                                                                                                                                                                                                                                                                                                                                                    | Names only, as a cross-check.                                                                                                                                                               |
| seanprashad/leetcode-patterns                                                                                           | CC BY-NC 4.0 (checked 2026-12-10)                                                  | Problems grouped by pattern                                                                                                                                                                                                                                                                                                                                                                                                                                  | Names only, as a cross-check. Nothing copied.                                                                                                                                               |
| doocs/leetcode                                                                                                          | CC BY-SA 4.0 (checked 2026-12-10)                                                  | Solutions to most problems                                                                                                                                                                                                                                                                                                                                                                                                                                   | Compare our own solutions against it. Don't copy: share-alike would apply to our text.                                                                                                      |
| williamfiset/Algorithms, TheAlgorithms/Python, trekhleb/javascript-algorithms                                           | MIT                                                                                | Reference implementations                                                                                                                                                                                                                                                                                                                                                                                                                                    | Cross-check our code.                                                                                                                                                                       |
| System Design Primer                                                                                                    | CC BY 4.0 (stated in its README)                                                   | HLD concepts, exercises                                                                                                                                                                                                                                                                                                                                                                                                                                      | Reuse with attribution.                                                                                                                                                                     |
| awesome-low-level-design (ashishps1)                                                                                    | GPL-3.0                                                                            | LLD problems and code                                                                                                                                                                                                                                                                                                                                                                                                                                        | Link or read only. Copying code would make our code GPL.                                                                                                                                    |
| ByteByteGo system-design-101, karanpratapsingh/system-design, Hello Interview, OI-wiki, USACO Guide                     | Unclear, non-commercial, or no licence                                             | —                                                                                                                                                                                                                                                                                                                                                                                                                                                            | **Link and summarise in our own words.** No verbatim copying.                                                                                                                               |
| "Company-wise LeetCode" GitHub datasets (liquidslr ★36k, krishnadey30, snehasishroy, MysteryVaibhav, hxu296, codejeet…) | Mostly no licence. Content is copied from **LeetCode Premium's paid company tags** | Company → problem lists with frequency                                                                                                                                                                                                                                                                                                                                                                                                                       | **Not imported.** They are copies of a paid product, the same problem as copying NeetCode Pro. Company tags come from our own evidence-based research instead (§4.8).                       |
| Your own ChatGPT guides                                                                                                 | Yours                                                                              | 23 guides                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Import (see §4.7).                                                                                                                                                                          |

Rule of thumb: **MIT/CC-BY content can be imported with attribution. Anything else is linked and rewritten in our own words.** Visitors will be able to read the app without an account (§4.10), so treat everything in it as published.

---

## 3. Scope

### Goals

1. **Guide library** in the format of §2.2, fast to read, with chapters, a TOC, and search.
2. **Problem bank** with our own, larger list, built from what companies really ask (§4.2), next to Blind 75 / NeetCode 150 / NeetCode 250 / Core Skills. Each problem has hints, solutions, and **visualizations**.
3. **Visualizer engine** reusable in both guides and solutions.
4. **Progress and revision**: status, stars, notes, spaced review, an activity view (no streaks).
5. **System design track** (HLD + LLD), built on the ChatGPT research plan.
6. **Company tags from our own research**: every tag backed by dated, linked public evidence (§4.8). The aim is to be _better_ than NeetCode's tags (recency and sources visible), not a copy of them.
7. **The free NeetCode features worth having**, rebuilt our own way: lists, cheat sheets, quizzes, hints, solutions, visualizations, and progress. List membership (which problems are in which list) is collected from NeetCode's pages; problem names are facts, not content.
8. **A roadmap** that shows where I am and what to do next (§4.9).
9. **Open reading:** everything that doesn't need saving works without an account (§4.10).
10. **A home page** that says what this is and makes you want to start (§4.11).

### Non-goals (for now)

- Social features, discussions, versus mode.
- Video courses (revisit later).
- **A code editor, test runner or judge.** Every problem links to LeetCode, and that's where solving and submitting happen.
- AI chat inside the app (possible later; see §8).
- Languages other than Python, TypeScript, and (optional) Java.
- Copying the ChatGPT guides as they are. They are a **style reference**. Content is re-authored in the new structure (§5).

---

## 4. Functional requirements

Priority: **P0** = MVP, **P1** = next, **P2** = later.

### 4.1 Guide library (P0)

- G1. Hierarchy: **Track** (DSA, System Design) → **Topic** (e.g. Graph Traversal) → **Chapter** → **Section**. Each chapter is its own route/page.
- G2. Topic landing page: Learning Roadmap cards (chapter, summary, status), Quick Reference table, and links to the topic's cheat sheet and practice list.
- G3. Reader: sticky left **topic/chapter nav**, right **"on this page" TOC** with scroll-spy, previous/next chapter, deep links on every heading, and a reading progress bar.
- G4. **Language toggle** (Python / TypeScript / both side by side; Java can be enabled in settings), global and remembered. Code blocks have copy buttons and syntax highlighting done at build time.
- G5. Content components: KaTeX math · tables · callouts (_Interview trap_, _Py vs TS difference_, _Advanced insight_, _Interview default_, _Key invariant_) · diagrams (SVG/Mermaid) · **embedded visualizer** + auto-rendered static dry-run table · toggle comparisons · collapsible proofs.
- G6. End-of-chapter block: **Key Takeaways**, **Recognition Checklist**, **Pitfalls**, **Self-Test** (question first, answer revealed on click; my answer recorded for review).
- G7. **Cheat sheet** page per topic (printable, one screen when possible), plus a combined "all patterns" recognition table.
- G8. Remember the last-read position per topic and offer "Continue where you left off" on the home page.
- G9. (P1) Personal highlights and margin notes on any section.
- G10. (P1) Glossary terms with hover definitions (e.g. _invariant_, _DAG_, _amortized_).

### 4.2 Problem bank (P0)

- P1. Import the 450 problems from `.problemSiteData.json`: name, slug, pattern, difficulty, list membership, video id.
- P2. Lists: **our own list first** (below), then **Blind 75, NeetCode 150, NeetCode 250, Core Skills**, plus my own custom lists (e.g. each guide's practice roadmap, with _Must Solve_ flags).
- P3. List view grouped by pattern: status · star · name · difficulty · **has-visualization** badge · links (LeetCode, NeetCode video on YouTube). Filters: list, pattern, difficulty, status, starred, "due for review". Search by name or number.
- P4. **Problem page** (reading-first, single column):
  - Summary _in our own words_ + our own example + "Open on LeetCode" link
  - **Progressive hints** (recommended complexity, then Hint 1…n, each revealed on click), imported from `hints/`
  - **Prerequisites**, each linking to the relevant guide section
  - **Approaches** (brute → optimal): intuition · algorithm · **visualizer** · code (Python · TypeScript · Java only; other imported languages are dropped) · complexity
  - **Asked at**: company chips with "last reported" date and an evidence count, opening the evidence list (§4.8)
  - **Common pitfalls**
  - "Related problems" (same pattern) and "Taught in" (guide sections that use it)
  - My notes, status, confidence, and "solve again on" date
- P5. Solutions are imported from `articles/*.md` (convert the `::tabs-start` blocks to our code-tabs component). Where the article lacks Python or TypeScript, fill from the language folders.

#### Our own list (P1)

The bank is currently NeetCode's: 436 of its problems and its lists. That is a good base, but not the
goal. We add a list of our own, bigger than NeetCode 250 and chosen for what large companies ask now.

- B1. **Size:** around 350 to 400 problems. The evidence decides the number; we don't pad it.
- B2. **Three sizes in one list:** _Core_ (about 100), _Main_ (about 250) and _Full_. Each contains the
  one before, so stopping at any size still leaves you with a balanced set.
- B3. **A problem gets in for one of two reasons:** at least two independent reports say that a large
  company asked it in the last two years (evidence rules in §4.8), or it teaches a pattern that nothing
  else in the list teaches. It stays out if it's nearly the same as one already in.
- B4. **The reason is visible** on the problem page, in one line: "Reported by 3 candidates at Meta and
  Uber, last in Oct 2026" or "The clearest example of a monotonic deque".
- B5. **Cross-check** against other curated lists (§2.3). A problem that several of them recommend and we
  don't have is looked at again. Being on a list is a hint, not evidence.
- B6. **New problems need our own content**, because the MIT articles don't cover them: a summary and
  example, hints, at least one worked approach with its cost, and tested Python and TypeScript. They may
  join the bank without a walkthrough. Java is optional.
- B7. **Known gaps to start with.** These well-known problems are missing from the bank today, and
  Part 1 covers their patterns: Contiguous Array, Subarray Sums Divisible by K, Subarray Product
  Less Than K, Subarrays with K Different Integers, Max Consecutive Ones III, Next Greater Element II,
  Basic Calculator II, Linked List Cycle II, Interval List Intersections, Minimum Number of Arrows.
- B8. **Work in batches,** by topic for patterns and by company for evidence (§4.8). Every batch leaves
  the list usable. Version and date are shown, and old evidence fades (CT2), so problems can drop out.

### 4.3 Visualizer engine (P0 core, coverage grows)

- V1. **Trace-driven**: a visualization is a list of `Step { line?, caption, state, highlights }`. The renderer is generic, and traces are data.
- V2. **Trace authoring:** write the algorithm once in TypeScript as an instrumented generator (`yield snapshot(...)`) that emits steps for any input. That gives (a) custom inputs for free and (b) a guarantee that the visualization matches real code. Hand-written JSON traces are allowed for special cases.
- V3. **Controls:** previous / play-pause / next, speed 0.5x/1x/2x, scrubber with ticks, reset, "Step k / N", keyboard (← → space), fullscreen.
- V4. **Input panel**, plus an **edit-input** mode (P1) that re-runs the generator.
- V5. **Synced code view:** highlight the current line in the Python/TS code beside the canvas.
- V6. **Primitive widgets** (each takes a variable from `state`):
  - P0: array (indices, pointer labels `i/j/l/r`, highlighted ranges/windows) · scalar variables · hash map · set · stack · queue/deque · linked list (with pointer arrows) · binary tree · graph (nodes/edges, colour by state) · 2-D grid · DP table (1-D/2-D, dependency arrows) · call stack / recursion tree
  - P1: heap (tree + array dual view) · trie · intervals timeline · union-find forest · bit row · matrix with paths
- V7. Colour legend per visualization (e.g. _Current / Active ancestor / Finished / Unvisited_) from a shared palette that works in dark and light mode.
- V8. **Static dry-run table** auto-generated from the same trace (columns chosen per visualization), so content stays usable without interaction and prints well.
- V9. The same component embeds in guide MDX (`<Visualizer algo="bfs" input={...} />`) and in problem approaches.
- V10. Performance: visualizers are lazy-loaded and hydrate only when scrolled into view. No step re-renders the whole page.

### 4.4 Progress and revision (P0 basic, P1 smart)

- R1. Per problem: status _(not started / attempted / solved / solved with help)_, star, confidence 1–5, notes, solve history (date + time taken).
- R2. Per guide chapter: unread / reading / done. Self-test answers logged.
- R3. Solved counts by difficulty and an activity heatmap. Progress per topic is the roadmap's job (§4.9), and "continue" belongs on the home page (§4.11).
- R4. (P1) **Spaced repetition:** problems and self-test questions resurface on a schedule based on confidence. Built as our own small schedule, not SM-2 or FSRS (see PROGRESS, Decisions). Shows a daily "Review today" queue.
- R5. (P1, after deployment, decided 2026-12-12) **Import from NeetCode:** one-time import of my solved/starred state. Exact source TBD: a manual CSV or a browser-console export from the logged-in page. I'll run that myself.
- R6. (P1) **Roadmap:** see §4.9.

### 4.5 Search and navigation (P0)

- S1. Global **Cmd/Ctrl+K** palette across topics, chapters, headings, problems (name/number), cheat-sheet rows, and glossary.
- S2. Static search index built at compile time (no server needed).
- S3. Full keyboard navigation (j/k between problems, ←/→ between chapters).

### 4.6 System design track (P1)

- SD1. Same reader as the guides. Two sub-tracks: **HLD** and **LLD**.
- SD2. Seed curriculum from the ChatGPT research plan: requirements & service goals → request path/API/state → data model, constraints, indexes → capacity & scaling → caching & consistency → queues, retries, idempotency → operations & failure diagnosis → (later) deeper distribution. LLD covers responsibilities, invariants, SOLID through concrete changes, composition, testing, and TypeScript implementations.
- SD3. Practice problems in order: URL shortener → deck of cards (LLD) → export job service → parking lot (LLD) → email notifications → rate limiter (LLD → HLD). Each has a timed attempt, then a reveal of a worked design.
- SD4. **Interview framework** page (the 40-minute time-boxed HLD and 35-minute LLD outlines) and the **0/1/2 self-assessment rubric** as an interactive scorecard saved per attempt.
- SD5. Diagrams: SVG drawn from data in `packages/content/diagrams`. (P2) my own attempt diagrams saved alongside the reference.

### 4.7 Content pipeline (P0)

- C1. Content lives **in the repo as MDX** (version-controlled, diffable, editable in VS Code). Frontmatter: `topic, chapter, order, prerequisites, problems[], sources[], status`.
- C2. **Generation workflow:** the guide prompt template (§2.2) is saved as a reusable prompt file. Per topic, generate chapter by chapter, review, and commit. Visualizers are referenced by id rather than produced as one-off widgets.
- C3. **ChatGPT guides are a style reference, not a source to import.** The 23 guides (39 prompts) set the teaching voice and depth. Content is **re-authored** into the new curriculum (§5) from trusted sources, and the export (`conversations.json`) is kept only as a reference to mine for good explanations and examples.
- C3a. **Guides teach patterns; problem pages hold solutions.** A chapter shows a worked problem as a card that links to the problem page, so each problem is solved in exactly one place. This removes the duplication in the ChatGPT guides, where the same problems were fully re-solved inside guides.
- C4. **Source attribution block** on every page that adapts MIT/CC content (source, licence, link). A `THIRD_PARTY_NOTICES.md` in the repo.
- C5. Content checks in CI: every Py/TS code block compiles or runs against its examples, every visualizer id exists, every internal link resolves.

### 4.8 Company tags: our own research (P1)

Goal: _"Which problems has company X actually asked recently, and how do we know?"_ Every tag carries its evidence.

- CT1. **Data model:** `Company` · `Problem` · `Evidence { problem, company, source_url, source_type, reported_on, role?, level?, round? (phone/onsite/OA), location?, summary (our words), confidence }`. A company–problem tag is _derived_ from its evidence, not stored as a bare boolean.
- CT2. **Score** per company–problem: number of independent reports, weighted by **recency** (decay over ~18 months) and **source reliability**. Shown as _frequency bucket + "last reported Mon YYYY"_.
- CT3. **Sources (public only), in order of trust:**
  1. Official company prep pages (Google, Meta, Amazon, Microsoft… describe formats and question types; rarely exact problems)
  2. First-person interview reports: LeetCode Discuss "Interview Experience" posts, Reddit (r/leetcode, r/cscareerquestions, r/csMajors), public Blind posts, GeeksforGeeks interview experiences, Glassdoor (where publicly visible)
  3. Mock/"I was asked" write-ups on personal blogs
  4. Sites that collect reports from others (FastPrep, PracHub and similar): use them as leads. Find the original report. If there is none, the entry counts for less, and two such sites repeating each other count once.

  A report counts only if it names or unambiguously describes the problem. Variants ("asked a twist on Course Schedule") link to the base problem with a `variant` flag.
- CT4. **Research pipeline (agent-assisted, low volume):** per company, a research run (web search + browser) collects candidate reports, extracts _(problem, date, role, round)_, maps them to a problem slug, and writes evidence rows. Rows I haven't approved are labelled "not reviewed yet" and never hold up the next batch; a report that doesn't clearly name one problem is left out until I decide. We store facts and links plus a short summary in our own words, never copied post text. We respect each site's terms: no bulk scraping, and we read as a person would.
- CT5. **Coverage plan:** research in batches, then re-run each company quarterly to keep recency honest.
  - **Batch 1 (big tech):** Google · Meta · Amazon · Apple · Microsoft · Netflix
  - **Batch 2 (top tech/product):** Nvidia · Bloomberg · Uber · LinkedIn · Airbnb · Stripe · ByteDance/TikTok · Salesforce · Adobe · Oracle · Atlassian · Databricks
  - **Batch 3 (finance/trading + strong DSA bars):** Goldman Sachs · JPMorgan · Citadel · Two Sigma · Jane Street (format notes only; few LeetCode-style problems)
  - **Later, on demand:** any company I'm actively interviewing with, including regional employers.
- CT6. **UI:** Company page (problems sorted by score, filters by role/round/recency, evidence drawer) · a company filter on every list · "Asked at" chips on problem pages · a "Prep for company X" list generator that mixes company-tagged problems with pattern gaps from my progress.
- CT7. **Not used:** the LeetCode Premium copies on GitHub (§2.3).
- CT8. **Format notes per company**, dated and linked: number of rounds, length, whether code is run, whether
  AI tools are allowed. Interview formats are changing (several 2026 guides report AI-assisted coding
  rounds at Meta; not verified by us yet), and that affects how to practise.

### 4.9 Roadmap (P1)

NeetCode's tree is the starting point, because its form is right: one screen, from top to bottom, with
progress on every topic. We keep that and fix what's missing (§2.1).

- M1. **One page, `/roadmap`**, in the main navigation. Topics are places on a map, joined by lanes that
  show what builds on what. Lit means done, like everywhere else in Darb.
- M2. **Always one clear next step**, marked "You are here": first reviews that are due, then the topic
  already started, then the next topic whose prerequisites are done.
- M3. **Two kinds of progress per topic:** chapters read and problems solved. Both are written out, not
  only coloured.
- M4. **Forgetting is visible.** A finished topic with due reviews shows that. (Needs R4.)
- M5. **Click a topic** to open a panel beside the map (a full-height sheet on phones): its one-line summary,
  what it needs, its chapters, then its problems in the stages from our guides. Each problem has status,
  star, difficulty and a direct LeetCode link. Nothing is more than two clicks away.
- M6. **A switch for the list** (ours in its three sizes, NeetCode 150, 250, Blind 75). The map stays the
  same and the counts change.
- M7. **Nothing is locked.** Prerequisites are advice.
- M8. **Simple to build:** prerequisites live in `curriculum.ts`, and a test checks that they have no loop
  and agree with the study order. No dragging or zooming. On phones, the same topics appear as one
  vertical path.
- M9. Signed out, it shows the same map without progress and suggests starting at the top.

First version of the lanes. Only direct prerequisites are listed, and the three Toolkit topics stand
before the first one. Optional topics are drawn apart.

| Topic                                                                  | Builds on                    |
| ---------------------------------------------------------------------- | ---------------------------- |
| Hashing · Two pointers · Stacks and queues · Bits · Maths and geometry | Arrays and strings           |
| Sliding window                                                         | Two pointers, Hashing        |
| Prefix sums                                                            | Hashing                      |
| Binary search · Linked lists                                           | Two pointers                 |
| Intervals                                                              | Prefix sums                  |
| Recursion                                                              | Stacks and queues            |
| Binary trees · Backtracking                                            | Recursion                    |
| Binary search trees                                                    | Binary trees, Binary search  |
| Heaps · Tries · Graph traversal                                        | Binary trees                 |
| Topological sort · Union-Find                                          | Graph traversal              |
| Shortest paths                                                         | Graph traversal, Heaps       |
| Spanning trees                                                         | Union-Find, Heaps            |
| Greedy                                                                 | Intervals                    |
| DP: foundations                                                        | Backtracking                 |
| DP: grids, strings, knapsack                                           | DP: foundations              |
| DP: advanced                                                           | DP: grids, strings, knapsack |
| _Optional:_ Segment and Fenwick trees                                  | Prefix sums, Binary trees    |
| _Optional:_ String algorithms                                          | Hashing                      |
| _Optional:_ Advanced graphs                                            | Graph traversal              |

### 4.10 Reading without an account (P1, its own piece of work)

Today every page sends you to the login. Instead, visitors can do everything that doesn't need saving.

|                                                          | Signed out            | Signed in           |
| -------------------------------------------------------- | --------------------- | ------------------- |
| Guides, cheat sheets, all patterns, search               | yes                   | yes                 |
| Walkthroughs, including editing the input                | yes                   | yes                 |
| Problems, hints, solutions, lists, filters               | yes                   | yes                 |
| Roadmap, company pages                                   | yes, without progress | yes                 |
| Language and light/dark choice                           | kept in the browser   | kept in the browser |
| Status, confidence, stars, notes, sections read, reviews | no                    | saved               |

- A1. **No walls.** A page never redirects to the login. Login stays a page you choose to open.
- A2. **Say it once, quietly.** Where saving would happen, one line says "Sign in to save your progress". No
  pop-ups, and no buttons that look usable and then fail.
- A3. **Nothing is stored for visitors,** so nothing is promised that could get lost.
- A4. **The API stays closed.** Every endpoint with personal data still needs a session, with tests that
  prove it. Public pages make no calls that fail for visitors.
- A5. Registration is separate and comes first: an email and a password of 12 characters or more.
- A6. Before the app is put online: attribution on every page that uses imported content (C4), and the checks
  in the [identity](../brand/identity.md#before-opening-it-to-other-people).

### 4.11 Home page (P1, its own piece of work)

**Built on 2026-12-11:** the rain question for visitors and the lit house when signed in, chosen from three
directions on the canvas. The town it replaced was cluttered, and a newcomer couldn't tell what the site was.

- H1. **In five seconds you know** what this is, who it's for and what to click.
- H2. **Signed out:** a short, plain promise, one main button into a guide, and the real thing on the page, such as a
  walkthrough you can step through. Then, clearly apart: guides, roadmap, problems.
- H3. **Signed in:** what to do now comes first (continue, reviews due), then progress. The whole map lives
  on the roadmap, so home doesn't have to show every topic.
- H4. **One idea per section**, with clear space between sections. If two things compete, one goes.
- H5. Still Darb, and still calm: no streak pressure and no marketing talk.
- H6. **Design before code:** two or three directions on the design canvas, at desktop and phone size, night
  and day. I choose one, then it's built.

---

## 5. Curriculum structure (DSA)

### 5.1 Why restructure

The ChatGPT set has 23 guides from 39 prompts, organised by **data structure** ("Sets", "Hash Maps", "Queues & Deques", "Monotonic Stacks" each standalone). Interviews test **patterns**, and several of those guides teach one mental model split across topics. Meanwhile some real topics are missing (DP, topological sort, Union-Find, shortest paths). The new structure follows these rules:

1. **A topic = one mental model.** If two guides share the same core invariant, they're one topic (e.g. _sets + hash maps → Hashing_; _stacks + queues + monotonic stack/queue → Stacks & Queues_).
2. **A chapter = one pattern**, 15–30 minutes of reading, ending in the takeaway/checklist/self-test block. Big topics get more chapters, not more topics.
3. **Grids and matrices are not a topic.** A grid is an _implicit graph_, so grid BFS/DFS is a chapter of Graphs. Pure matrix manipulation (rotate, spiral, transpose) is a chapter of Arrays.
4. **Topic order follows prerequisites**, so each topic only uses ideas taught before it (it becomes the roadmap graph, R6).
5. **Problems live on problem pages** (C3a). Chapters link to them.

### 5.2 Proposed structure: 6 core parts plus an optional one, 32 topics (29 core)

Chapters listed are a first cut. ✦ marks content that has no ChatGPT guide today.

**Part 0: Toolkit**

- 0.1 **How to solve interview problems**: clarify → examples → brute force → optimise → code → test; talking while coding ✦
- 0.2 **Complexity analysis**: big-O, amortised cost, recursion cost, space, reading constraints to guess the target complexity
- 0.3 **Language toolkit**: Python / TypeScript / Java for interviews. Built-ins and their costs (`deque`, `heapq`, `Counter`; TS has no heap or deque; Java collections), gotchas ✦

**Part 1: Linear structures and techniques**

- 1.1 **Arrays & strings**: dynamic arrays, in-place edits, string building, sorting & custom comparators, _matrix manipulation_ (rotate, spiral, transpose)
- 1.2 **Hashing**: sets, maps, counting, grouping by a canonical key, encoding composite keys
- 1.3 **Two pointers**: opposite ends, same direction (read/write), partitioning (Dutch flag), k-sum
- 1.4 **Sliding window**: fixed, variable, "at most K" counting trick, window + hash map
- 1.5 **Prefix sums & difference arrays**: 1-D, 2-D, prefix + hash map for subarray counts, range updates
- 1.6 **Binary search**: classic, lower/upper bound, rotated arrays, _search on the answer_
- 1.7 **Stacks & queues**: stack, queue/deque, design (Min Stack), **monotonic stack**, **monotonic deque**
- 1.8 **Linked lists**: dummy nodes, reversal, fast/slow + Floyd, merge, reorder, LRU design
- 1.9 **Intervals & sweep line**: sort + merge, insert, overlap counting, sweep events

**Part 2: Recursion and trees**

- 2.1 **Recursion**: call stack, divide & conquer, recursion → memoisation (bridge to DP)
- 2.2 **Binary trees**: DFS orders, BFS/level order, top-down vs bottom-up, paths, LCA, construction, serialisation
- 2.3 **Binary search trees**: invariant, validate, k-th smallest, insert/delete
- 2.4 **Heaps & priority queues**: top-K, k-way merge, two heaps (median), scheduling
- 2.5 **Tries**: insert/search/prefix, wildcard, trie + grid backtracking
- 2.6 **Backtracking**: subsets, combinations, permutations, duplicates, board/constraint search, pruning

**Part 3: Graphs**

- 3.1 **Graph modelling & traversal**: representations, BFS/DFS, components, cycles (directed vs undirected), bipartite, clone · **grids as graphs** · multi-source BFS · state-space BFS (keys, wall breaks)
- 3.2 **Topological sort & DAGs**: Kahn, DFS order, scheduling, DP on DAGs ✦
- 3.3 **Union-Find**: path compression, union by rank, dynamic connectivity, redundant edges ✦
- 3.4 **Shortest paths**: BFS recap, 0-1 BFS, Dijkstra, Bellman-Ford / k-stops ✦
- 3.5 **Spanning trees & advanced graphs**: Prim, Kruskal, Eulerian path (Reconstruct Itinerary) ✦

**Part 4: Optimisation**

- 4.1 **Greedy**: exchange arguments, interval greedy, jump games, gas station
- 4.2 **Dynamic programming I**: recursion → memo → tabulation, state design, 1-D (stairs, robber, decode, coin change, LIS) ✦
- 4.3 **Dynamic programming II**: grid DP, two strings (LCS, edit distance), knapsack family (0/1, unbounded, subset sum) ✦
- 4.4 **Dynamic programming III**: state machines (stock problems), interval DP (burst balloons), tree DP, bitmask ✦

**Part 5: Math and bits**

- 5.1 **Bit manipulation**: XOR tricks, masks, counting bits, bitwise add ✦
- 5.2 **Math & geometry**: GCD, modular arithmetic, fast power, digit manipulation, basic geometry ✦

**Part 6: Advanced (optional, for Hard problems)**

- 6.1 Segment tree & Fenwick tree ✦ · 6.2 String algorithms (KMP, Z, rolling hash) ✦ · 6.3 More graph algorithms (SCC, bridges) ✦

### 5.3 Mapping from the ChatGPT guides

| ChatGPT guide(s)                                              | New home                          |
| ------------------------------------------------------------- | --------------------------------- |
| Complexity Analysis                                           | 0.2                               |
| Arrays, Strings, Sorting                                      | 1.1                               |
| Sets, Hash Maps                                               | 1.2                               |
| Two Pointers · Sliding Window · Prefix Sums · Binary Search   | 1.3 · 1.4 · 1.5 · 1.6             |
| Stacks, Queues & Deques, Monotonic Stacks                     | 1.7                               |
| Linked Lists · Intervals                                      | 1.8 · 1.9                         |
| Recursion · Binary Trees · BST · Heaps · Tries · Backtracking | 2.1 · 2.2 · 2.3 · 2.4 · 2.5 · 2.6 |
| Graph Traversal (+ grids)                                     | 3.1                               |
| Greedy                                                        | 4.1                               |

### 5.4 Chapter template (refined from your prompt)

Topic landing: roadmap cards · quick-reference table · prerequisites · practice list link.
Concept chapter: mental model → diagrams/visualizer → costs → takeaways/self-test.
Pattern chapter: **Intuition · Recognition · State & invariant · Reasoning (brute → better) · Visual walkthrough (visualizer + static dry run) · Template (Py/TS[/Java]) · Complexity · Pitfalls · Worked problems (cards) · Self-test**.
Topic close: recognition cheat-sheet table (_clue → approach → invariant → common mistake_), counterexamples, and a staged practice roadmap with _Must Solve_ flags.

---

## 6. Non-functional requirements

- N1. **Speed:** content pages are statically generated. First load under 1s on a normal connection, with no lag regardless of guide length (chapters are split into pages, and visualizers hydrate lazily). Content must render even if the API is down.
- N2. **Reading comfort:** dark-first with a light mode, roughly 70-character line length, good type scale, readable on phones.
- N3. **Offline:** PWA. Visited content and progress work offline and sync later. (P1)
- N4. **Own account, open reading.** Personal data is only ever sent to its owner (§4.10). Runs locally from day one, and the same setup deploys to a server unchanged.
- N5. **Data safety:** nightly Postgres backups. Progress is exportable as JSON.
- N6. **Accessibility:** keyboard-operable visualizers, `prefers-reduced-motion` honoured, colour plus label (never colour alone) in legends.
- N7. **Extensibility:** adding a new life-area module must not touch the interview-prep module. Modules talk only through the shared platform (auth, user, review engine, search, notifications).

---

## 7. Stack (recommendation)

### 7.1 Recommendation: a TypeScript monorepo with Next.js (web) + NestJS (API) + Postgres

```
<repo>/
  apps/
    web/        Next.js (App Router): UI shell, statically generated content pages, app screens
    api/        NestJS: one Nest module per domain (auth, users, prep, reviews, companies, later: habits, fitness…)
    worker/     (later) NestJS standalone + BullMQ/Redis: research runs, reminders, imports
  packages/
    ui/         design system (Tailwind + Radix primitives)
    viz/        visualizer engine (trace runner + primitives); no app dependencies
    content/    MDX guides + problem data + zod schemas; built at compile time
    contracts/  zod schemas / OpenAPI-generated typed client shared by web ↔ api
    config/     tsconfig, eslint, prettier presets
  infra/        docker-compose (postgres, api, web; caddy for prod)
```

**As built (2026-12-12):** `apps/web`, `apps/api`; `packages/shared` (request zod schemas and response
types, in place of `contracts`), `packages/viz`, `packages/content`, and `packages/code-check` (runs the
code in the guides). There is no `ui` or `config` package: UI lives in `apps/web/src/shared`, presets at
the root. No worker yet. `infra/` has only `compose.dev.yml` (Postgres); production hosting is still
open (§9). See [architecture](../architecture.md).

| Concern              | Choice                                                                                                        | Why                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo             | pnpm workspaces + Turborepo                                                                                   | Shared packages and cached builds. Each module stays isolated.                                                                         |
| Web                  | **Next.js**                                                                                                   | Static generation keeps reading instant (N1). React for visualizers. Server components for app screens.                                |
| API                  | **NestJS**                                                                                                    | You know it. Its module system matches "one module per life area". Guards for auth and DI for testing. Serves a future mobile app too. |
| DB                   | **PostgreSQL + Drizzle**                                                                                      | You know both. One schema per module (`prep.*`, later `habits.*`) keeps domains apart.                                                 |
| Contracts            | zod requests and plain response types in `packages/shared` (built; no generated client)                       | End-to-end types without coupling web to Nest internals                                                                                |
| Auth                 | Session auth in Nest (open registration, httpOnly cookie, rate-limited login and registration; passkey later) | About half a day of work. The same code works locally and deployed.                                                                    |
| Content              | MDX in `packages/content`, compiled by Next (Shiki, KaTeX, rehype)                                            | Version-controlled and editable in VS Code. No DB needed to read.                                                                      |
| Search               | Our own static index, built at compile time (`features/search/build-index.ts`)                                |                                                                                                                                        |
| Jobs (later)         | BullMQ + Redis in `apps/worker`                                                                               | Company-tag research runs, review reminders                                                                                            |
| Local run            | `docker compose up`                                                                                           |                                                                                                                                        |
| Deploy (when wanted) | The same compose file on a small VPS (e.g. Hetzner, about €5/month) behind Caddy (auto-HTTPS), or Railway/Fly | Phone access = PWA install over HTTPS. A native app (Expo) can reuse the API later.                                                    |

### 7.2 Why not Next.js alone?

Next.js alone could run interview prep with less setup. The split earns its keep because of the **life-platform** goal:

- several domains with their own data and rules,
- background jobs (research, reminders),
- likely a mobile client.

All three fit a standalone API better than Next's route handlers, and NestJS is your strongest backend tool. The cost is one more app to run, which `docker compose` hides. Mitigation: content pages never call the API, so the reading experience doesn't depend on it.

---

## 8. Phased delivery

| Phase                                | Delivers                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0: Foundation**                    | Monorepo, compose, Nest API with auth + Postgres/Drizzle, Next shell with login, design system, reader components (nav, TOC, toggles, callouts, math, code tabs), MDX pipeline, search, CI.                                                                                                                                               |
| **1: MVP**                           | Problem bank (450 problems, articles, hints from neetcode-gh; trimmed to Py/TS/Java) · lists incl. NeetCode 250 and Core Skills collected from logged-in pages · progress tracking + NeetCode progress import · visualizer engine (P0 primitives) + visualizations for the NeetCode 150 optimal approaches · Parts 0–1 of the curriculum. |
| **2: Curriculum**                    | Parts 2–5 · roadmap · our own problem list with the first company batches · spaced repetition · quizzes.                                                                                                                                                                                                                                  |
| **3: Company pages + system design** | Company pages and filters, further batches · HLD/LLD track, framework pages, scorecard.                                                                                                                                                                                                                                                   |
| **On their own**                     | Reading without an account (§4.10) · new home page (§4.11).                                                                                                                                                                                                                                                                               |

The order of work right now is in [PROGRESS.md](PROGRESS.md).

---

## 9. Decisions

| Question                      | Decision                                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Hosting & auth                | Local first, with auth built in from the start so deploying later needs no rework.                                      |
| Stack                         | Monorepo: Next.js web + NestJS API + Postgres/Drizzle (§7).                                                             |
| Languages                     | Python + TypeScript; Java optional; nothing else.                                                                       |
| NeetCode 250 / Core Skills    | Collect list membership (names only) from the logged-in NeetCode pages. Rebuild every free-visible feature our own way. |
| ChatGPT guides                | Style reference only. Re-author in the new structure (§5).                                                              |
| Company tags                  | Yes, from our own evidence-based public research (§4.8). Don't import the Premium copies.                               |
| Repo                          | New private GitHub repo, generic name **life-tracker**. Brand: Durba (§10).                                             |
| Company batches               | Big players first (CT5).                                                                                                |
| Own problem list (2026-12-10) | Yes, bigger than NeetCode 250 and based on what companies ask (§4.2).                                                   |
| Roadmap (2026-12-10)          | Keep NeetCode's top-to-bottom tree and add a next step, chapters, stages and reviews (§4.9).                            |
| Solving (2026-12-10)          | On LeetCode. We don't build an editor or judge.                                                                         |
| Visitors (2026-12-10)         | Can read and use everything that doesn't save (§4.10).                                                                  |
| Home page (2026-12-10)        | Landing page "a question in the rain", signed-in page "one house" (§4.11), chosen on 2026-12-11.                        |

### Still open

- **Hosting (2026-12-12):** where to deploy, at low cost, with HTTPS for the PWA. Being researched.
- **Repository:** a new name, and whether to make it public after a check for secrets and licences.

---

## 10. Brand name

**Durba**, chosen on 2026-12-10. This module is **Durba Prep**. See [the identity](../brand/identity.md).
