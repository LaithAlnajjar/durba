# Health stage 1: build plan

> Status: approved 2026-12-17. Parts 1 to 4 and 6 are built. Requirement codes (W1, T4…) point to [REQUIREMENTS.md](REQUIREMENTS.md).

**Goal:** from 1 January, a full gym session is logged in Durba, with no signal, without opening Notes.

## What stage 1 has

- Train: the logging screen, the plan as a rotation, pasting a workout, history, the body map
- Weight: weigh-ins and the trend
- Today as the home page, with Prep's reviews on it

## What waits

- **Lanes, Add food and the Food tab** wait for stage 2. Without a food log they would be empty. Until then Today opens
  with the next workout, and Weigh in is the button at the bottom.
- **Goals** (G1–G3) move to stage 2. Their only output is a calorie and protein target.
- Rest timer, runs, waist: as already planned, later.

## How it works

**Data.** One migration adds the Postgres schema `health` with four tables. Each row belongs to a user.

| Table       | Holds                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------- |
| `exercises` | name, other names, main muscles, equipment, kg or lb, weight step, rep range, hidden or not |
| `plans`     | one per account: workouts a week, and the rotation with each workout's exercises and sets   |
| `workouts`  | which plan workout it was, start and end, its exercises with every set                      |
| `weigh_ins` | one weight in kg per day                                                                    |

- A workout's exercises and sets are saved as one JSON document, checked by a zod schema, and so is the plan. They are
  always written and read whole, and this is simpler than several tables that have to be kept in step. The API refuses
  an exercise it doesn't know. Exercises are hidden, never deleted, so old workouts keep their names.
- A set with no reps was done but not counted (`~`). A set with no weight was done without any.
- Planned workouts per week is the length of the rotation, unless you set another number.
- Records, trend, muscle sets and the next workout are worked out, never stored.

**API**, in `modules/health`:

| Route                                   | Does                                                                               |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| `GET /health/log`                       | everything: exercises, plan, workouts, weigh-ins                                   |
| `PUT /health/workouts/:id`, `DELETE`    | saves or removes a whole workout; the phone makes the id, so sending twice is safe |
| `PUT /health/exercises/:id`             | adds or changes an exercise                                                        |
| `PUT /health/plan`                      | saves the rotation                                                                 |
| `PUT /health/weigh-ins/:date`, `DELETE` | saves or removes a weigh-in                                                        |

Everything loads at once, as Prep does. A year of workouts is an estimated 200 KB. The server check that
answered at `/health` is now at `/status`.

**Offline.**

- The phone keeps a copy of the log, the workout in progress, and whatever hasn't been sent. Every tap is written to the
  phone first.
- Finished workouts and weigh-ins are sent when the app opens, when signal returns, and after finishing. One line says
  "Saved on this phone, not sent yet" until they are.
- The workout opens inside the Train page rather than on a page of its own, so starting never waits for a page to load.
- `sw.js` gives up on a slow network after 3 seconds and shows the kept page. Today it waits as long as the network does,
  which is the worst case in a basement gym.
- Changes wait in a list, the newest one for each thing. Exercises are sent first, because a workout needs them. While
  something waits, it tries again every 30 seconds, because a weak signal doesn't say when it's back.
- The copy is tied to the account. Signing out clears it, and warns first if something hasn't been sent. If the session has
  ended, nothing is lost: it is sent after signing in again.
- This changes a rule in Prep's notes: "nothing personal is kept" becomes true for Prep only.

**Web.**

- `shared/health/`: the store (loading, saving, offline) and the rules, because both Today and Train need them.
- `features/today`, `features/train`, `features/trend`.
- Rules, each a pure function with tests: next workout, starting reps and weight, when to go up, when three sessions
  brought nothing, muscle sets, records, weight trend, and reading a typed line.
- How the rules decide, where the requirements left it open:
  - A training week starts on Sunday.
  - "Stuck" is three times in a row at the same weight without more reps than the time before them. The lighter week is
    about 10% less, on a weight the equipment has.
  - An extra set is not an improvement. More weight is, even with fewer reps.
  - Only the sets at the heaviest weight of the day are compared, so a warm-up doesn't count against you.
  - The weight trend is a straight line through the last 21 days. Its speed shows after 3 weigh-ins over a week.
  - A line that can't be read is shown as it was typed, never guessed at.
- Pages split into two groups with a header and tab bar each: Prep keeps Darb, Health gets Night gym. Today belongs to the
  Health look. Night gym's colours are set once, for dark and light.
- Prep's home moves from `/` to `/prep`. Visitors still see the landing page at `/`.

## Parts

One branch and pull request each, in this order. Each leaves the app working.

| #   | Part                                                                                       | Done when                                                                                                               |
| --- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | **Data and API.** Tables, routes, shared shapes, `/status`                                 | API tests pass, including that another account can't read or change anything, and that saving twice changes nothing     |
| 2   | **Rules.** Every rule above, and the reader for typed lines                                | Tests pass on lines shaped like the real notes: `10-7.5`, `~`, `45lbs+20kg`, two names for one exercise                 |
| 3   | **Logging.** The store, offline, the logging screen, pasting a workout, adding an exercise | In a production build with the network off: start, log, close the app, reopen, finish. It arrives once when back online |
| 4   | **Train page.** Start, body map, history and chart per exercise, plan editor               | Your three workouts are set up by pasting them, and the next one is suggested correctly                                 |
| 5   | **Weight and Trend.** Weigh in, trend, chart                                               | The trend matches hand-worked examples, including missed days                                                           |
| 6   | **Today and Prep's move.** Home page, tab bars, `/prep`                                    | Rest day, first day and a normal day look like Round 4, and every old Prep link works                                   |

**If time runs short,** parts 1 to 4 are enough to stop using Notes on 1 January. Start would then be one tap further
away, on Train.

**Setting up.** There is no setup wizard. You paste your notes, one day or many, and check what it found. Workouts that
share more than half of their exercises are taken as the same one, so the plan comes out of the paste and you only name
its workouts. They also give the first session numbers to beat. They become the start of the history, and can be deleted
once part 4 shows it.

**In a workout,** an exercise can be swapped for another or done later, which moves it after the others still to do.
A saved workout can be opened again to fix a number. It keeps its date.

**The Train page's other views** (exercises, one exercise, workouts, one workout, the plan) change only the address, as
`/train?show=exercise&id=…`. The page stays the same, so they work offline, and the phone's back gesture works.

## Checks

- Every part: lint, types, tests and build, and the screens at phone and desktop size in both themes.
- Part 3 also runs in a real browser with the network off and with a very slow network.
- The last check is yours: one real session on the iPhone. Nothing here replaces it.

## Needed from you

| What                                                                                                            | When                                            |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **Hosting.** Offline use needs HTTPS, so the gym needs the hosted app. Choose the server and create the account | Before 1 January; building can start without it |
| **Lower B**, if you want one                                                                                    | Any time; the plan can change whenever you like |

## Risks

- **iOS can clear a website's saved data.** Adding Durba to the home screen makes that much less likely, and workouts are
  sent as soon as there is signal. A workout that hasn't been sent exists only on the phone.
- **Two devices at once:** the last save of a workout wins.
- **Home moves.** It is the one change to Prep. It comes last, so it can't hold up logging.
