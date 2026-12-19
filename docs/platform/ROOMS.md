# Durba's rooms

> Written 2026-12-19 after the redesign (PRs #26 to #36). It replaces `COHESION.md`, whose shared bar and
> `/start` flow Laith rejected after trying them.

Durba is one account with rooms in it. Today there are two: **Prep** (the patterns behind coding interviews)
and **Health** (training, food and weight). Each room has its own bar, its own look, its own setup and its own
signed-out view. One key, the account, opens both.

## Why rooms

The first attempt (PR #25) put one bar over everything (Today · Health · Prep · You) with each module's places
in a second row, and `/start` asked about both modules at sign-up. Laith found it random to move around and
wanted the modules clearly apart, with setup only when you first use one. What made it jarring was everything
changing between modules at once, not the colours alone, so each room now keeps its own colours and its own
places, and the only things shared are the mark, the account and the type.

## Moving around

- **Each room has its own bar.** Prep: Home, Guides, Problems, Review, Roadmap (Darb's window tabs; at the
  bottom on phones). Health: Today, Train, Food, Trend, Goal (Night gym). A workout in progress still has the
  whole screen.
- **The Durba mark opens the room switcher** (`shared/room-switcher.tsx`): the rooms, Prep's other places
  (companies, system design, patterns, glossary, notes), each room's settings, the theme, the account and
  signing out.
- **Addresses.** Prep keeps its paths (`/prep`, `/learn`, `/problems`, `/review`, `/roadmap`, `/design`,
  `/companies`). Health lives under `/health`; the old `/train`, `/food`, `/trend`, `/goal`, `/check-in`
  redirect. `/welcome` redirects to `/`, and `/start` is gone.
- **Coming back.** `/` sends people who are signed in to the room they used last. The room's bar writes the
  `durba-room` cookie when one of its pages shows; the proxy only reads it, because it also sees links Next
  prefetches in the background and can't tell them from visits.

## Setting up: only when you first use a room

- The account keeps which rooms are set up (`setup.setUp`, migration `0011_setup_per_room`) and the language
  for code (`setup.code`). Accounts from before count as set up in both rooms.
- **Signing up** asks for an email and a password, nothing else, and goes back to the page you came from,
  otherwise to `/prep`.
- **Health:** the first visit to any Health page while signed in goes to `/health/setup`: goal, body, today's
  weight (which gives the first calorie and protein target), then training (start an empty workout, or later).
  Every step can be skipped, and so can the whole setup. You can run it again from You.
- **Prep** needs nothing to start reading. The first time code with a language switch appears (a guide's code,
  a visualiser's code, a problem's solutions), it asks which language you code in, right there. The answer is
  kept on the account, or in the browser for visitors, and copied to the account after signing in. Sample code
  on Prep's front page doesn't ask.

## Signed out

- **`/` is the homepage** (`features/homepage`): the night street with Prep's house and Health's gym, the
  meaning of دُرْبَة, a try-it section (the real rain-question visualiser and a log-a-set sample that saves
  nothing), "Two rooms. One key.", "How the key works", the principles and one button to create an account.
  It has its own title, description and share card (`public/og.png`; links are absolute from `APP_ORIGIN`).
  The site stays `noindex` until the launch checks in `docs/brand/identity.md` are done.
- **Prep:** `/prep` shows visitors the rain-question landing and signed-in people Prep's home (both are in the
  page; the `visitor:` CSS variant picks one, so nothing flashes). Guides and problems are readable. Trying to
  save progress shows `SignUpTo` ("Keep it with an account"), which returns to the page with `?next=`.
- **Health:** visitors see the real pages filled with a sample (`shared/health/sample.ts`): four weeks dated
  from today of upper/lower training, meals including mansaf and a falafel sandwich, and weigh-ins with daily
  noise. `useHealth()` hands it to visitors and never calls the API for them. A "Sample week" band sits on every
  Health page. Every way to log (add food, weigh in, start a workout, change the goal, check in) opens a sign-up
  dialog in Health's colours instead, with `?next=` back to the page. Estimate, Read a label and Recipes show the
  invitation in place of a sample.

## The account

`/you` is in Darb (your own house: a window per room, lit once you use it) and holds the email and signing out,
each room's settings (Prep: code language; Health: one line per setting with a link to where it's changed),
and the theme. Each room's settings are also one step away from inside the room, in the switcher.

## Looks

- **Shared:** the mark, the type (Atkinson Hyperlegible Next for text, Barlow Condensed for titles and big
  numbers, Cairo for Arabic), the account and the sign-in pages.
- **Prep is Darb:** the town at night or by day, built from `shared/house.tsx` and `shared/town/`.
  See `docs/brand/identity.md`.
- **Health is Night gym:** charcoal and coral (training), sand (calories), blue (protein); its own drawings in
  `shared/health/art.tsx` (the gym at night, the bar, chalk, scales, a plate, a pot) and empty states in
  `shared/health/empty.tsx`. Mobile first, with a real multi-column layout from about 900px. Logging is never
  slowed down by any of it.
- **The homepage and You** stand in Darb's street, and show each room in its own colours.

## Adding a room

A new room gets an entry in `ROOM_PLACES` and `ROOM_HOME` (`shared/places.ts`), a route group with its own
layout and bar, a line in the switcher, its setup on first use (added to `setup.setUp`), a signed-out view,
and a building on the homepage street.
