# One Durba: navigation, onboarding and one look

> Status: written and built 2026-12-19 on `feat/platform-cohesion`. Migration `0010_account_setup` adds the account setup.

## What was wrong (audit, 2026-12-19)

Seen at phone width and on a wide screen, dark and light, with an empty account and one with three weeks of data.

- **Two apps in one.** Prep has the Durba bar on top and five tabs at the bottom (Today, Prep, Review, Guides,
  Problems). Health has no top bar and four different tabs (Today, Train, Food, Trend). Tapping Today in Prep
  swaps the whole tab bar.
- **You can get stuck.** On a phone in Health there is no way to Prep: the Prep link shows only on wide screens.
  Goal and Check-in are in no menu. Health has no sign-out and no theme switch.
- **No onboarding.** A new account lands on Today with a calorie track that has no target, a card asking to
  "paste workouts from your notes", and nothing on what Durba is for.
- **Two type systems.** Prep: Atkinson Hyperlegible Next with Barlow Condensed headings. Health: Rubik.
  Buttons, cards, inputs and spacing are each module's own.
- **Health's rough edges.** Actions that are only bold words ("Log a run", "Pick a goal", "Measure your waist
  too"), dashes for missing numbers on Goal, an empty track drawn with a stray finish line, and uneven spacing.

## Decisions

### 1. One shell, four places

The same bar everywhere: **Today · Health · Prep · You**. At the bottom on phones, at the top on wide screens.

- **Today** is the home for every module: what's due in Prep and Health today.
- **Health** and **Prep** are modules. Each has its own row of places under the bar: Health has Train, Food,
  Trend and Goal; Prep has Overview, Guides, Problems, Review and Roadmap. On phones the row scrolls sideways.
- **You** holds the account, the theme, the code language, the modules you use, Health's settings, and sign-out.
- A workout in progress still has the whole screen.

Why: a hub with modules scales to a third module (Habits) without a sixth tab. Every daily Health action (add
food, start the workout, weigh in) is one tap from Today, so moving Train and Food one level down costs nothing
day to day. Nothing important is only on wide screens.

### 2. Onboarding: one for Durba, then one per module that needs it

- **Durba** (after registering, `/start`): what you want Durba for, Interview prep, Health, or both. Saved on
  the account, so the phone and the laptop agree. Modules you didn't pick are hidden from the bar, and can be
  turned on in You.
- **Health** needs numbers before it can help, so it has a short setup (`/start/health`): goal, body, today's
  weight (which gives the first calorie and protein target, shown with what it means), then training: paste
  workouts, start empty, or later. Every step can be skipped.
- **Prep** needs nothing to start reading, so its setup is one question: which language for code.
- Anything skipped stays on Today as one "Finish setting up" card until it's done or dismissed.
- Accounts that existed before this count as set up with both modules, so nobody is sent through it twice.

Why: one platform step tells Durba what to show; module steps only where a module can't work without them.
Forcing Prep users through Health questions (or the other way) is the main thing that makes onboarding feel long.

### 3. One look, two rooms

- **Shared:** the shell, the type (Atkinson Hyperlegible Next for text, Barlow Condensed for titles and big
  numbers), the button, input, card and list styles, spacing and corner radius.
- **Each module's room:** its ground colour and its meaning-colours. Prep keeps Darb's night street and its
  town drawings. Health keeps Night gym's charcoal and coral (training), sand (calories), blue (protein).
- The shell takes the room's colours, so moving from Prep to Health feels like walking into another room of
  the same house, not opening another app.

Why: Laith chose Darb for Prep and Night gym for Health, and found Darb out of place in Health. What made it
jarring wasn't the colours but everything else changing too: the bar, the type, the buttons.

## Parts

| #   | Part                                                                       | State |
| --- | -------------------------------------------------------------------------- | ----- |
| 1   | The shell: one bar, module rows, the You page                              | built |
| 2   | One look: shared type and components, Health moved onto them               | built |
| 3   | Onboarding: modules on the account, `/start`, Health and Prep setup, Today | built |
| 4   | Health polish, screen by screen                                            | built |
| 5   | Checks, docs                                                               | built |
