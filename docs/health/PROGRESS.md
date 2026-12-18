# Health stages 2 to 4: progress

Read this first on every run. Each session works in its own worktree under `.claude/worktrees/`; its branch is named in the table. The plan is [PLAN-2.md](PLAN-2.md). Integration branch: `feat/health-stage-2`
(from `feat/health-weight`). Nothing is pushed.

## Parts

| #   | Part                | Branch                  | State  | Session                                                  |
| --- | ------------------- | ----------------------- | ------ | -------------------------------------------------------- |
| 1   | Shared data         | `feat/health-food-data` | merged | main                                                     |
| 2   | Food log and search | `feat/health-food-log`  | merged | `food-log` (local_2e59a675-ea63-4e6c-b46f-0f0f143ced2e)  |
| 3   | Recipes and labels  | `feat/health-recipes`   | merged | local_c16df452-8766-4366-9a88-d1f5631983f1               |
| 4   | Estimated meals     | `feat/health-estimates` | merged | `estimates` (local_e3d0f95f-e06c-4aca-8eac-2d59426ea87c) |
| 5   | Lanes on Today      | `feat/health-lanes`     | merged | `lanes` (local_61cc8351-f980-422c-8749-6e533598aace)     |
| 6   | Goals and fasting   | `feat/health-goals`     | merged | `goals` (local_aa40d59b-8dd3-42f2-a9a6-98f554f035fc)     |
| 7   | Check-in            | `feat/health-check-in`  | merged | local_41a7a1cc-d212-486f-9487-9fda4d8abe79               |
| 8   | Later (stage 4)     | `feat/health-later`     | merged | local_23c4d945-f18c-4b68-a40f-47f8a5552302               |

**All eight parts are merged into `feat/health-stage-2`.** Lint, types, tests (273 web, 62 API) and the build pass on
it together, and one look at phone width in dark and light on a separate database found nothing wrong.

## Migrations to run on the dev database

Run `pnpm db:migrate` once for each, after merging. None have been run on the dev database.

- `0009_health_food` (part 1)

## Waiting on Laith

- **Drop the test databases** the sessions left, once they're no longer needed:
  `life_tracker_part4`, `life_tracker_part5`, `life_tracker_part6` (and `life_tracker_test`, from stage 1).
- **Try on the iPhone:** the barcode camera (the browser pane blocks cameras), a real label and a real meal estimate
  once the key is set, and a fasting day.
- **Light-mode lane colours:** paler than Round 4's light boards (see part 5). Say if they should be deeper.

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

### Part 2, food log and search

- Open Food Facts and USDA are asked at once, 5 s each, and their results take turns (at most 20), so neither hides
  the other; if one fails the other's still show.
- Products without calories or protein are left out; kcal is worked out from kJ when that's all there is; per 100 g,
  kcal is capped at 900 and each nutrient at 100 g, because some products are typed in wrong.
- USDA search uses only Foundation and SR Legacy foods (plain ingredients), with Atwater calories when the plain
  figure is missing.
- Changing an entry's grams scales its own numbers; the food is never read again, so the past doesn't change.
- Frequent foods are those eaten twice or more at the same meal in the last 60 days.
- Scanner: `barcode-detector` 3.2.6 with `zxing-wasm` 3.1.9, pinned; the wasm is bundled under `/_next/static/media`, so
  scanning works offline, and it loads only when the camera opens.
- Copying between a fasting and a normal day matches the meals up.

### Part 3, recipes and labels

- Claude is asked for the label exactly as printed (per 100 g or per serving, kcal or kJ); the server does the
  arithmetic, so the numbers aren't left to the model.
- A reading is refused when 100 g gives more than 950 kcal or more than 105 g of nutrients, a serving has no weight,
  or the kcal are more than max(30, 25%) from the macros; it is asked again once, then 502. No label in the photo: 422.
- Checking a label uses the by-hand form, filled in. A recipe's portion is 300 g until changed; "Cooked it again"
  clears the pot weight and changes the recipe in place.

### Part 7, check-in

- A check-in on day D looks at food from D−7 to D−1, and at weigh-ins up to and including D (morning weigh-ins).
- The calorie average uses the last 28 days, to match `share = complete ÷ 28`; the 10-of-14 hold uses the last 14.
- An unusual week's days are left out of the average and the share, but still count for 10-of-14, so one unusual
  week doesn't also hold the next.
- Limits apply in order: the 1% floor, the 150 kcal step, then resting energy, which wins if they conflict.
- The target is rounded to 10, like `targets()`.
- The sentence explains by weight when the weight points the same way as the change, otherwise by maintenance.
- A late check-in is keyed by the check-in day and counts as done for 7 days from it.

### Part 8, stage 4

- Runs are logged on Train (`/train?show=run`), sit in the history mixed with workouts, with pace. They don't count
  towards Today's training marks yet.
- The rest timer keeps its end time in `lt:rest`, so it survives closing the app; it starts on logging a set, not on
  fixing one, and says once that it won't ring while the phone is locked.
- Waist shows on Trend as one quiet line until the first measurement; a reminder after 14 days, only once you've
  measured before.
- Prayer times: Fajr at 18° (Jordan's Ministry of Awqaf and the Muslim World League both use it), Maghrib at sunset
  plus the minutes each country adds (5 for Jordan's cities, 3 for Dubai), kept in the built-in city list. Far north in
  summer, Fajr falls back to 18/60 of the night. Built-in cities show times in their own time zone. Tests match
  published times within 3 minutes for Amman, Dubai and London.
