# Health stages 2 to 4: build plan

> Status: written 2026-12-18. All eight parts are built and merged into `feat/health-stage-2` (2026-12-19). Requirement codes (F1, G2, R5…) point to [REQUIREMENTS.md](REQUIREMENTS.md).
> Progress and every decision taken along the way: [PROGRESS.md](PROGRESS.md). Stage 1: [PLAN.md](PLAN.md).

**Goal:** before Ramadan (about 8 February 2027), a whole week of food is logged in Durba, including a meal out,
and from stage 3 the calorie target follows real results and says why in one sentence.

## How it works

Everything follows stage 1: one `GET /health/log` loads it all, the phone keeps a copy, every change waits in the
queue and is sent with ids made on the phone, so sending twice is safe. Shapes are defined once in
`packages/shared/src/health.ts`. Rules are pure `*-rules.ts` files in `apps/web/src/shared/health` with tests.

**Data.** One migration (`0009_health_food`) adds every table stages 2 to 4 need, so the parts after it never
touch the database at the same time.

| Table          | Holds                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `foods`        | your own foods: name, brand, barcode, where it came from, nutrients per 100 g, servings, recipe, hidden |
| `food_entries` | what you ate: day, meal, name, grams, its own copy of the nutrients, and for estimates the range        |
| `days`         | how a day was closed (complete, partial, empty) and whether it was a day off from fasting               |
| `phases`       | goal, start, optional end and target weight, weekly rate, protein per kg                                |
| `settings`     | one per account, saved whole: body for the formula, calorie target, check-in day, fasting, prayer city  |
| `check_ins`    | one per week: what was suggested and why, what you chose, the note, whether the week was unusual        |
| `runs`         | distance, time, how it felt (stage 4)                                                                   |
| `waists`       | one waist measurement per day, in cm (stage 4)                                                          |

- A recipe is a food with a list of ingredients and the weight of the finished pot. Its nutrients per 100 g are
  worked out when it's saved, so a portion is logged like any food (F5).
- A food entry keeps its own nutrients, so changing a food later doesn't rewrite the past.
- An estimated meal is an entry with a low and a high number beside the likely one, and its parts (F6). A meal saved
  by size (F7) is an entry with a size, whose numbers come from your own past meals, and can be described later.
- The calorie target is `settings.kcal`. It is changed only by you or by accepting a check-in (C3). When it's empty,
  the starting formula is used (§4).

**API**, in `apps/api/src/modules/health`: `PUT` and `DELETE` for each table, the same way as stage 1, and three
online-only helpers, each in its own controller:

| Route                                          | Does                                                                                            | Part |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---- |
| `GET /health/food-search?q=`, `/barcode/:code` | your search goes to Open Food Facts and USDA FoodData Central; results are not saved until used | 2    |
| `POST /health/labels`                          | reads a photo of a nutrition label (Arabic or English) with Claude                              | 3    |
| `POST /health/estimates`                       | estimates a meal from a photo, a description, or both, with Claude                              | 4    |

Claude is called only from the server, with the key in `ANTHROPIC_API_KEY`. Without it, both helpers answer that
they aren't set up, and the rest works. Photos are never stored.

## Parts

One branch each, merged into `feat/health-stage-2`, which starts from `feat/health-weight`.

| #   | Part (branch)                                                                                                                                                                | Done when                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | **Shared data** (`feat/health-food-data`): migration, shapes, API, change queue, base rules (food totals, starting target, fasting days), Food tab                           | API tests pass for every new route, including another account and saving twice; an old phone copy still loads        |
| 2   | **Food log and search** (`feat/health-food-log`): `/food` day page, Add food (recent, frequent, search, barcode, by hand), copy a meal or day, close the day (F1–F3, F8, F9) | A day is logged from search and barcode with no typing of numbers, and works offline from kept foods                 |
| 3   | **Recipes and labels** (`feat/health-recipes`): `/food/recipes`, `/food/label` (F4, F5)                                                                                      | A pot is weighed and a portion logged by weight; a label photo becomes a food under its barcode                      |
| 4   | **Estimated meals** (`feat/health-estimates`): `/food/estimate`, small/normal/big (F6, F7, F10)                                                                              | A meal out gets a low, likely and high number with at most one question; without a key or signal, it's saved by size |
| 5   | **Lanes on Today** (`feat/health-lanes`): the two lanes, Add food and Weigh in, the hard days (T5–T9)                                                                        | Normal day, rest day, first day, over the calories and a fasting day look like Round 4                               |
| 6   | **Goals and fasting** (`feat/health-goals`): `/goal` page, phases history, body for the formula, fasting mode (G1–G3, R1–R6)                                                 | A goal sets the protein target and starting calories; fasting renames meals and holds the target                     |
| 7   | **Check-in** (`feat/health-check-in`): §4 rules, `/check-in` page, its line on Today (C1–C3)                                                                                 | The first suggestion can be explained in one sentence, and the hand-worked examples match                            |
| 8   | **Later** (`feat/health-later`): runs, rest timer, waist, prayer-time city (W12, W13, B4, R7)                                                                                | Each one works offline and is off or out of the way until wanted                                                     |

Parts 2, 4, 5 and 6 run side by side after part 1. Parts 3, 7 and 8 follow, as sessions finish: 3 after 2 (it
links from Add food), 7 after 5 and 6 (it adds to Today and uses the goal), 8 after 6 (prayer city sits with fasting).

**Who touches what**, so no two sessions edit the same file:

| Part | Owns                                                                                                            |
| ---- | --------------------------------------------------------------------------------------------------------------- |
| 2    | `features/food/**` except the pages below, `app/(health)/food/page.tsx`, `modules/health/food-search.*`         |
| 3    | `features/recipes/**`, `features/label/**`, their pages under `app/(health)/food/`, `modules/health/labels.*`   |
| 4    | `features/estimate/**`, `app/(health)/food/estimate/`, `modules/health/estimates.*`                             |
| 5    | `features/today/**`                                                                                             |
| 6    | `features/goal/**`, `app/(health)/goal/`, a link on `features/trend/trend.tsx`                                  |
| 7    | `features/check-in/**`, `app/(health)/check-in/`, `shared/health/check-in-rules.ts`, a line in `features/today` |
| 8    | `features/train/**` (rest timer, runs), `features/trend/**` (waist), a city picker in `features/goal`           |

`health.module.ts` gets one line per new controller; those merge by hand. Shared files (`packages/shared`,
`shared/health/*`) are changed only by part 1. A part that finds it needs a change there makes the smallest one,
says so in its report, and it is merged first.

**Links between parts** are plain addresses, so no feature imports another:
`/food?add=1&meal=…`, `/food/estimate?date=…&meal=…`, `/food/label?barcode=…`, `/food/recipes`, `/goal`,
`/check-in`.

## What was built, beside the plan

- Each part was built as planned, in the files it owned. The only shared file more than one part changed was
  `health.module.ts`, one line each.
- Routes added beside the plan: `GET /health/estimates/ready`; labels answer 422 when the photo shows no label.
  Estimates and labels are throttled at 20 a minute per account.
- Runs sit in Train's history but don't count towards Today's training marks yet.
- Prayer times are worked out in `features/goal/prayer-rules.ts` and shown only on `/goal`, not on Today.
- The decisions each part took are in [PROGRESS.md](PROGRESS.md).

## Checks

- Every part: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and one quick look at phone width in dark and
  light against a test database.
- At the end: everything merged together, the same checks, and one pass through a whole day.
