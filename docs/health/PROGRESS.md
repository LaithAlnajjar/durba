# Health stages 2 to 4: progress

Read this first on every run. Each session works in its own worktree under `.claude/worktrees/`; its branch is named in the table. The plan is [PLAN-2.md](PLAN-2.md). Integration branch: `feat/health-stage-2`
(from `feat/health-weight`). Nothing is pushed.

## Parts

| #   | Part                | Branch                  | State          | Session                                                  |
| --- | ------------------- | ----------------------- | -------------- | -------------------------------------------------------- |
| 1   | Shared data         | `feat/health-food-data` | merged         | main                                                     |
| 2   | Food log and search | `feat/health-food-log`  | in progress    | `food-log` (local_2e59a675-ea63-4e6c-b46f-0f0f143ced2e)  |
| 3   | Recipes and labels  | `feat/health-recipes`   | ready to start | card task_8dad7680                                       |
| 4   | Estimated meals     | `feat/health-estimates` | merged         | `estimates` (local_e3d0f95f-e06c-4aca-8eac-2d59426ea87c) |
| 5   | Lanes on Today      | `feat/health-lanes`     | merged         | `lanes` (local_61cc8351-f980-422c-8749-6e533598aace)     |
| 6   | Goals and fasting   | `feat/health-goals`     | merged         | `goals` (local_aa40d59b-8dd3-42f2-a9a6-98f554f035fc)     |
| 7   | Check-in            | `feat/health-check-in`  | ready to start | card task_c8273367                                       |
| 8   | Later (stage 4)     | `feat/health-later`     | ready to start | card task_c675a30d                                       |

Parts 3, 7 and 8 have their briefs written as session cards (ids in the table). The app wouldn't start them from
a turn that began with a session event, so they wait for a click, or for a run started by Laith's own message, which
can start them with `start_session` and `proposal_id`.

## Migrations to run on the dev database

Run `pnpm db:migrate` once for each, after merging. None have been run on the dev database.

- `0009_health_food` (part 1)

## Waiting on Laith

- **Drop the test databases** the sessions left, once they're no longer needed:
  `life_tracker_part4`, `life_tracker_part5`, `life_tracker_part6` (and `life_tracker_test`, from stage 1).

- **`ANTHROPIC_API_KEY`** in `apps/api/.env`, for label photos and estimated meals. Without it they say they aren't
  set up; everything else works.
- **`USDA_API_KEY`** (free, from api.data.gov) in `apps/api/.env`. Without it USDA search uses `DEMO_KEY`, which allows
  only a few searches an hour.

## Decisions

- **One migration for all of stages 2 to 4,** in part 1, so parallel parts never race on migration numbers.
- **Settings are one JSON row checked by zod and saved whole,** like the plan: later fields (check-in day, fasting,
  prayer city, rest timer) need no migration.
- **A recipe is a food with ingredients and a cooked weight;** its per-100 g numbers are worked out on saving, so search
  and logging treat it like any food.
- **Nutrients are stored as one JSON value** (kcal, protein, carbs, fat, fibre), on foods per 100 g and on entries as
  eaten. They are always read and written whole.
- **The calorie target is `settings.kcal`;** accepting a check-in writes it, so there is one place it lives (C3).
- **Meals outside fasting are breakfast, lunch, dinner and snacks.** The requirements name only the fasting ones.
- **Photos are never stored,** on the server or the phone. F10's default (delete afterwards) is all that's built.
- **Claude through the official SDK, model `claude-opus-5-5`,** with structured output and the server-side refusal
  fallback on. It is the latest model; one call per label or meal costs little.
- **Each API test run gets its own database** (`life_tracker_test_<pid>`), dropped afterwards, so sessions running tests
  at the same time don't wipe each other's.
- **Browser checks by sessions use their own ports and database:** part n uses web `32n0`, API `42n0`, database
  `life_tracker_part<n>`.
- **Health API tests from part 1 on use `food.api.test.ts`** beside `health.api.test.ts`; the API takes JSON up to 9 MB,
  for photos.
- **Sessions don't edit this file;** they report their decisions, and the coordinator copies them here on merging.

### Part 4, estimated meals

- An answer is checked before it's shown: low ≤ likely ≤ high, and the likely kcal within max(60, 25%) of its macros.
  One that fails is asked again once, then the API gives up with 502.
- At most 20 estimates a minute per account, so a stuck loop on the phone can't run up a bill.
- Small, normal and big are the lower quartile, median and upper quartile of your last 60 meals of that kind, with the
  same split of protein, carbs and fat; below 5 meals they use fixed numbers per meal.
- Without a key only sizes are offered, with a line saying estimates aren't set up; without signal, the same, and it
  suggests describing the meal later.
- Changing the likely kcal past the range widens the range. The question and its answer are kept in the description.
- An entry saved by size is named like "Normal lunch"; describing it later keeps its id.

### Part 5, lanes on Today

- The week's average uses complete days this week; until one is complete, every day with food logged counts.
- "Still on target" shows only when the average is at or below the target, and not with fewer than 2 days.
- While fasting the header says "Fasting, day N", not "Ramadan": the mode isn't only for Ramadan.
- The lanes show the day that food logged now belongs to, so after midnight on a fasting night they show the evening
  before.
- On a fasting day the main button is "Add iftar" until iftar is logged; the workout's Start is grey and says "After
  iftar", as Round 4 shows.
- Light mode uses the shared `--kcal` and `--protein`, which are paler than Round 4's light boards (`#e3a947`,
  `#3a8ba0`). Left as it is for now; changing it means changing `theme.css` for all of Health.

### Part 6, goals and fasting

- Starting a goal on the day the current one started replaces it, rather than ending it before it began.
- A phase ends at its own end date or the day before the next one starts, whichever comes first.
- Main lifts in a phase's history compare the first and last time in the phase (exercises done at least twice, top 3).
- A fast shorter than 10 days holds the target the whole way through.
- "Lower to 3 a week" remembers the old number only until the page reloads; after that it says what the plan asks now.
- Fasting mode starts with today to 29 days later as its dates, and asks for the weigh-in moment with nothing picked.
