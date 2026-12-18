# Health Module — Requirements

> Status: v0.1 draft, 2026-12-15. Written from two rounds of questions and a sample of the workout notes.
> Stage 1 is built ([plan](PLAN.md)). Stages 2 to 4 are built on `feat/health-stage-2` ([plan](PLAN-2.md),
> [progress and decisions](PROGRESS.md)), not yet merged to main or tried on the phone.
> Working name: **Durba Health**.

---

## 1. Why this exists

One place to log workouts, food and body weight, and to get something useful back each week. It replaces
workout notes on an iPhone, and food tracking that stopped because some meals couldn't be logged.

**Who it's for:** one person. Lifts upper/lower, planned 4 times a week, at a gym. Has a bathroom scale and a
kitchen scale, no watch. Weighs food at home and sometimes eats where nothing can be weighed.

**It works if, three months in:**

1. Every workout is logged here and none in Notes.
2. A dinner at someone's house gets a rough number instead of a blank day.
3. The calorie target comes from real results, and it's clear why it moved or didn't.

**Principles**

- **Faster than Notes, or it fails.** Logging a set is two taps at most when it went like last time.
- **Rough beats missing.** The app accepts estimates, uncounted sets and half-finished days, and says what it
  can't tell from them.
- **It suggests, you decide.** No target, weight or plan changes without a tap from you.
- **Calm.** No streaks, no guilt for a missed day. Missed sessions wait; they don't turn red.

---

## 2. What the workout notes show

Nine sessions, 4/10 to 25/10. They are a reference for the format, not data to import.

| Seen in the notes                                                             | What the app does                                                 |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| One line per exercise: `Incline DB Press 50lbs 10-8`                          | The same shape on screen: one row per exercise, reps side by side |
| Reps climb, then the weight goes up (50lbs 9-7, 10-8, 12-12, then 60lbs 11-7) | The progression rule (W7) is the one already in use               |
| 3, 3, then 1 finished week; no second lower day                               | The plan is a list of workouts, not fixed weekdays (W3)           |
| kg on some machines, lbs on others, and `45lbs+20kg`                          | Each exercise keeps its own unit; mixed entries are added up (W5) |
| `10-7.5`                                                                      | Half reps are allowed                                             |
| `~`                                                                           | Done, but not counted (W6)                                        |
| "Bicep Curls" and "Biceps Curl"                                               | One exercise can have several names (W8)                          |
| Dumbbell weights are the total of both hands                                  | Same here. The row also shows the weight per hand                 |

---

## 3. Requirements

Priority: **P0** = first release of that stage, **P1** = next, **P2** = later.

### 3.1 Today, the home page for every module (P0)

- T1. **Today** becomes the signed-in home page of Durba. It shows what today holds in every module: the next
  workout, calories and protein left, the morning weigh-in, and the Prep reviews that are due.
- T2. Each module adds its part in Today's own look, so the page reads as one. Tapping it opens the module. The
  current "one house" page becomes the home page of Prep.
- T3. Modules share the account, the menu, the spacing and the Durba logo. Colour, type and pictures inside a
  module belong to that module.
- T4. On phones, the bottom bar holds **Today** first, then the places of the module you're in. In Health those
  are Train, Food and Trend.
- T5. **Add food** is the main button on Today, always in the same place, with **Weigh in** beside it.
- T6. A module with nothing to say today takes one line, not a card.
- T7. **Lanes:** Today opens with a running track with two lanes of equal length, calories and protein. The bright part
  is what's left, and it shrinks towards the finish line. The numbers are in the middle.
- T8. The next workout sits under the lanes with **Start** and one mark for each planned workout of the week. After a
  workout, or when the week's plan is done, Start steps back.
- T9. **Days that aren't ideal** are designed, not left over: rest day, first day with no data, over the calories (no red,
  and the week's average beside it), and a fasting day.
- T10. **One meaning per colour:** coral is training, sand is calories, blue is protein. Everything else is plain.

### 3.2 Workouts (P0)

- W1. **Start** opens the suggested workout with every exercise, its weight, and last time's reps already there.
- W2. **Log a set** by accepting the suggested reps or changing them with plus and minus. The weight has its own plus
  and minus, in steps that fit the equipment, and either number can be tapped and typed. Any set can be fixed later, and
  the last step undone. Each set has its own button to remove it. Exercises can be added, reordered, skipped or swapped
  for this session. The exercise you're on opens in place in the list, so the order never changes by itself. Every other
  row shows last time and today side by side.
- W3. **The plan is a rotation.** Upper A, Lower A, Upper B, Lower B, or any other list. The app suggests the one
  you did longest ago. You can pick another, or start an empty workout.
- W4. **Pasting a workout.** A workout written the way the notes are (`Bench 95 8-8`) can be pasted, to set up the plan
  or add an old session. It shows what it understood before saving. There is no typing during a workout: the
  buttons were enough when it was tried.
- W5. **Units per exercise,** kg or lbs. History keeps what was entered. Comparisons convert.
- W6. **Uncounted sets.** An exercise can be marked as done without reps. It counts as training that day and is
  left out of records and suggestions.
- W7. **Progression.** Each exercise has a rep range (8–12 to start). When every set reaches the top, the app
  suggests the next weight up that the equipment allows. After three sessions without progress it says so and
  offers a lighter week. Both are suggestions.
- W8. **Exercises** come with a starter list (name, muscles, equipment, usual step in weight), and you can add your
  own and give them other names.
- W9. **Works without signal.** A workout can be started, logged and finished offline, and is saved when the
  phone is back online. Closing the app in the middle loses nothing.
- W10. **What you get back:** history per exercise as a chart, best sets, estimated one-rep max, and hard sets per
  muscle per week. After a workout, one short summary of what went up.
- W11. **Body map:** under Start on the Train page, the front and back of a body. Each muscle is shaded by the hard sets
  it got in the last 7 days: none, 1 to 5, or 6 and more. The least trained muscles are listed beside it. Tapping a
  muscle shows its sets and exercises. A set counts for every main muscle listed on its exercise. Sets done without
  counting reps are left out.
- W12. (P1) **Rest timer,** off by default. When it's on, it is a small count on the workout page. An installed web
  app can't be relied on to ring while the phone is locked, so it doesn't promise to.
- W13. (P2) **Runs:** distance, time and how it felt, typed in. They sit in the same history.

### 3.3 Weight (P0)

- B1. One number, typed on Today or Trend, with the last weight filled in. Kilograms.
- B2. The big number is always the **trend**, not this morning's weight. Single weigh-ins are small dots behind it.
- B3. The aim is 4 weigh-ins a week. The maths works with 3. A missed day needs nothing from you.
- B4. (P1) Waist measurement, every two weeks or so.

### 3.4 Food (P0)

- F1. **Targets:** calories and protein. Carbs, fat and fibre are shown but are not goals to hit.
- F2. **Add food** from recent and frequent foods first, then search, then a barcode, then by hand.
- F3. **Sources:** USDA FoodData Central for plain ingredients, Open Food Facts for packaged products. Every food you
  use is copied into your own list, so it keeps working if the source changes.
- F4. **Unknown product:** photograph the nutrition label, in Arabic or English. The app reads it, you check the
  numbers, and it's saved as your food under that barcode.
- F5. **Recipes by weight:** weigh the ingredients, then the finished pot. A portion is logged by its weight.
- F6. **Estimated meals.** For food that can't be weighed, give a photo, a description, or both. The app returns:
  - what it thinks is on the plate, with a rough amount for each part
  - a low, a likely and a high number of calories, and macros for the likely one
  - at most one question, when the answer would change the number a lot ("how much of it was rice?")

  You can change any part before saving. The meal is marked as estimated.
- F7. **No signal, or no wish to describe it:** save the meal as small, normal or big, based on your own past
  meals. It can be described later.
- F8. **Each day is complete, partial or empty.** Closing the day takes one tap. If it was left open, the app asks
  the next morning.
- F9. **Copy** a meal or a day from another day.
- F10. Photos sent for an estimate are deleted afterwards unless you choose to keep them.

### 3.5 Goals and phases (P0)

- G1. Pick a goal at any time: **lose fat, build muscle, both at once, maintain, or train for a race**. It starts a
  phase with a start date, and optionally an end date or a target weight.
- G2. The goal sets the weekly rate of weight change and the protein target. Starting values, all editable:

  | Goal         | Weight per week | Protein per kg of body weight |
  | ------------ | --------------- | ----------------------------- |
  | Lose fat     | −0.5%           | 2.0 g                         |
  | Build muscle | +0.2%           | 1.8 g                         |
  | Both at once | 0               | 2.0 g                         |
  | Maintain     | 0               | 1.6 g                         |
  | Race         | 0               | 1.6 g                         |

- G3. Old phases stay as a history: how long, how much weight, and what happened to the main lifts.

### 3.6 Weekly check-in and calorie target (P0)

- C1. Once a week, on a day you choose, the app shows one page: the weight trend, how many days were logged, training
  done against planned, and what it suggests for next week. You accept, change or skip it, and can add a note.
- C2. The suggestion follows the rules in §4 and always says why in one sentence.
- C3. The target never changes outside a check-in, unless you change it yourself. Your own number always wins.

### 3.7 Fasting mode (P0 for the food stage)

Ramadan 2027 starts around 8 February. The exact day depends on the moon, so you turn the mode on yourself.

- R1. A switch with a start and an end date. Any single day can be marked as not fasting.
- R2. Meals become **suhoor**, **iftar** and **evening**. Food after midnight counts towards the evening before, until
  you log suhoor. That starts the new day.
- R3. Today shows the calories left for the night, not a daytime countdown. It doesn't ask about food while you fast.
- R4. Weigh at the same moment each day. The app asks which one when the mode starts.
- R5. **The calorie target is held** for the first ten days of the fast and the first ten days after it, because the
  body holds a different amount of water and the scale misleads.
- R6. Workouts are not moved for you. The plan's target can be lowered for the month, for example to 3 a week.
- R7. (P1) Iftar and suhoor times for a city you choose.

---

## 4. The calorie target

Pure functions in `energy-rules.ts`, with tests. No AI is involved.

**Maintenance** is the calories at which weight stays the same.

```
start        = Mifflin–St Jeor resting energy × activity level
daily change = slope of a line through the weigh-ins of the last 21 days (kg per day)
measured     = average calories on complete days − daily change × 7,700
share        = complete days ÷ 28, at most 0.9
maintenance  = share × measured + (1 − share) × start
target       = maintenance + weekly goal in kg × 7,700 ÷ 7
```

**Why imperfect logs are fine.** If every day is logged 15% too low, `measured` comes out too low by the same
amount, and so does the target. The target is in the same units as the log, so it still works. What breaks it
is logging that changes from week to week.

**What counts**

- Only complete days go into the average. Partial and empty days are left out.
- Estimated meals count. A dinner that is 500 kcal off moves a 14-day average by about 36 kcal. Leaving those
  days out would be worse, because they are often the highest ones.

**When it holds the target and says why**

- fewer than 10 of the last 14 days are complete
- fewer than 3 weigh-ins in either of the last two weeks
- `measured` is below the resting energy, or more than 2.2 times it
- the week was marked as unusual (ill, travelling, started creatine), or fasting mode is holding it (R5)

**Limits**

- A check-in moves the target by at most 150 kcal.
- It never suggests less than the resting energy, or losing more than 1% of body weight a week.

The numbers here are sensible starting points. Review them after eight weeks of real data.

This is a tracker, not medical advice.

---

## 5. How it's built

Follows [architecture.md](../architecture.md): an area of its own in `apps/api/src/modules/health`, its own
Postgres schema `health`, and features under `apps/web/src/features`.

- **Today** works in the browser from what each module has already loaded, so it opens without signal. On the server,
  Health never reads Prep's tables.
- **Stored:** exercises, plans, workouts, sets, weigh-ins, foods, recipes, food entries, days, phases, check-ins.
- **Worked out, never stored:** trend, maintenance, records, volume, next workout.
- A food entry keeps its own calories and macros, so editing a food later doesn't rewrite the past.
- **Offline:** a workout in progress lives on the phone and is sent with ids made there, so sending twice is safe.
- **AI** is used only for F4 and F6, through the API server. The key never reaches the browser. If it fails, the
  meal can still be saved by hand or by size.
- **Barcodes** need a scanner library, because Safari on iPhone has no built-in one to rely on.

## 6. Stages

| Stage                           | Delivers                                                                        | Done when                                             |
| ------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **0. Hosting**                  | Durba online over HTTPS, with nightly backups                                   | It opens on the phone away from home                  |
| **1. Train** ([plan](PLAN.md))  | Today, workouts, weight                                                         | A full gym session is logged without Notes            |
| **2. Food** ([plan](PLAN-2.md)) | Goals, food log, lanes on Today, recipes, labels, estimated meals, fasting mode | A week is logged, including a meal out                |
| **3. Check-in**                 | Adaptive target, weekly page, phases history                                    | The first suggestion can be explained in one sentence |
| **4. Later**                    | Runs, rest timer, waist, prayer-time city                                       | Wanted by then                                        |

Stages 2 to 4 are built. Two things wait for real use: estimated meals and label photos need `ANTHROPIC_API_KEY`, and
the barcode camera has only been tried off the phone. Runs don't yet count towards Today's training marks.

The log starts fresh at the **new year**, so stages 0 and 1 come first. Stage 2 should be ready before Ramadan.
The target is the starting formula, or a number you type in, until a check-in is accepted.

## 7. Not planned

- Importing the old notes or the Cronometer history
- Social features, sharing, streaks and badges
- Vitamins and minerals
- Sync with Apple Health, watches or smart scales
- Coaching chat, or programs written by AI

## 8. Decisions

| Question         | Decision                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Goal             | Selectable, can change at any time                                                                                                        |
| Macros           | Full macros and fibre; calories and protein are the targets                                                                               |
| Estimated meals  | Yes, photo or description, saved as a range                                                                                               |
| Dumbbell weights | Total of both hands                                                                                                                       |
| `~` in the notes | Done but not counted                                                                                                                      |
| Old data         | Not imported; starts fresh at the new year                                                                                                |
| Fasting mode     | Yes                                                                                                                                       |
| Rest timer       | Optional and off by default                                                                                                               |
| Target changes   | Suggested weekly, accepted by you                                                                                                         |
| Home page        | One Today page for all modules                                                                                                            |
| The look         | Night gym with the lanes and the body map, as on page "Round 4" of the [design canvas](https://claude.ai/artifact/AtkXWdxHsexhLrzcpaDEAj) |

## 9. Still open

- **Hosting:** a 4 GB netcup server in Europe is recommended (about €7 a month with backups), not Namecheap. Not
  chosen yet, and it isn't confirmed that netcup accepts accounts from the owner's country.
- **Lower B:** which exercises it has, if it's still wanted.
