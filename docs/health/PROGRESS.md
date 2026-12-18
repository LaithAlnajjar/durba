# Health stages 2 to 4: progress

Read this first on every run. The plan is [PLAN-2.md](PLAN-2.md). Integration branch: `feat/health-stage-2`
(from `feat/health-weight`). Nothing is pushed.

## Parts

| #   | Part                 | Branch                  | State       | Session |
| --- | -------------------- | ----------------------- | ----------- | ------- |
| 1   | Shared data          | `feat/health-food-data` | in progress | main    |
| 2   | Food log and search  | `feat/health-food-log`  | not started |         |
| 3   | Recipes and labels   | `feat/health-recipes`   | not started |         |
| 4   | Estimated meals      | `feat/health-estimates` | not started |         |
| 5   | Lanes on Today       | `feat/health-lanes`     | not started |         |
| 6   | Goals and fasting    | `feat/health-goals`     | not started |         |
| 7   | Check-in             | `feat/health-check-in`  | not started |         |
| 8   | Later (stage 4)      | `feat/health-later`     | not started |         |

## Migrations to run on the dev database

Run `pnpm db:migrate` once for each, after merging. None have been run on the dev database.

- `0009_health_food` (part 1)

## Waiting on Laith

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
