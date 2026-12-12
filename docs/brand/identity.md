# Durba identity

Name and look chosen on 2026-12-10. Logo, navbar and the richer houses chosen on 2026-12-12.

## Name

**Durba**, from the Arabic دُرْبَة: habit, skill gained through practice, and the boldness to take on
any matter ([Almaany](https://www.almaany.com/ar/dict/ar-ar/%D8%A7%D9%84%D8%AF%D8%B1%D8%A8%D8%A9/),
quoting _Lisān al-ʿArab_).

- **Say it:** DOOR-ba, with a short "u" as in "put".
- **Latin spelling:** always "Durba". Never "Dirba" or "Durbah".
- **Arabic spelling:** دربة, or دُرْبَة where the vowels help.

## Idea

You become capable by returning to something until it is part of you. That holds for interview
problems, and equally for fitness, money or learning.

## Feeling

- **Calm:** steady repetition, with no pressure or streak-chasing.
- **Capable:** quiet confidence that comes from having done the work.
- **Personal:** your own practice, at your own pace.

It should never feel like hustle culture, corporate wellness, a generic AI startup, or only a coding
tool.

Most English speakers won't know the word, so the identity has to help convey its meaning.

## Look: Darb

**Darb** (درب, "path") shares its root with دُرْبَة. Places you learn are streets and houses, and what
you know is lit. Dark mode is the town at night. Light mode is the same town by day.

[Design canvas](https://claude.ai/artifact/LKupm7i8j93qQntoxt32Cb), page "Darb, further". Exact colours
and sizes live in `apps/web/src/app/globals.css`.

- **Three states, everywhere:** read or known is amber. Where you are now has the strongest contrast
  on the page: white at night, dark ink by day. Not reached yet is dark at night, a closed shutter by
  day. Never rely on the colour alone.
- **Reading comes first.** The street opens a guide at full strength, then the page goes quiet: plain
  headings with one small window, one calm panel for notes, no coloured boards.
- **Blue signs name places** (parts and topics), not headings inside a guide.
- **Amber is scarce.** Use it for what's lit, links at night, the interview label and the one main
  button.
- **Buildings come from one kit** (`house.tsx`, drawn from the pieces in `town.tsx`). New guides
  and topics need no new artwork. Houses have stone window frames with keystones and sills, shutters
  by day, flower boxes, iron balconies, carved screens, fanlit doors and things on the roofs. At night,
  lit windows glow softly. Lanterns and fanlights are lit only on houses you have read, so amber still
  means read.
- **Algorithms:** data in a line is seen from the street. Data that branches or spreads, such as trees
  and grids, is seen from above as a map.
- **Type:** Barlow Condensed for headings and labels, Atkinson Hyperlegible Next for reading, Overpass
  Mono for code, Cairo for Arabic. All are open source and served by the app.

**Logo** (chosen on 2026-12-12, canvas page "Navbar"): an arched window with glazing bars, lit
in its lower half, standing on a sill (`shared/logo.tsx`). Its frame takes the colour of the text
beside it. The app icon (`app/icon.svg`) is the same window; the PNG icons still show the old one.

**Navbar** (chosen on 2026-12-12, canvas page "Navbar", option 1): a dark band of its own in both
themes. The logo is on the left, the places are centred in capitals, and search, theme and signing
out are on the right. The page you're on is white, with a lit amber step under it. On phones the
places move to a tab bar at the bottom, each with a small window that lights for the page you're on.
The rest (companies, system design, patterns, glossary, notes, theme, sign out) is under the menu
button.

**Home** (chosen on 2026-12-11, canvas page "Home page"):

- **Visitors** see one interview question, how much rain stays on the roofs. The houses are the input,
  the water is the answer, and the rest of the page follows that one problem. The town stands behind
  the seven houses, with a moon at night and a lamp post at the end of the street.
- **Signed in**, home is one house with a window for each topic. It fills with light as you read, and
  your topic has the strongest contrast. What to do now stands beside it. It is the grandest house in
  town: a tiled frieze under the cornice, a studded door with two lanterns, an olive tree and a vine.
- The map of all topics is the roadmap's job.

**Signing in and registering** (chosen on 2026-12-11, canvas page "Sign in and register"): the form stands in
the open door of a house. While you choose a password, each character lights a window.

## Platform and modules

The platform is **Durba**. Modules are named "Durba" plus one plain word. **Durba Prep** (interview
prep) is the first. Later areas are undecided; "Durba Habits" and "Durba Money" are only examples.

The repository is `durba`. Package names stay `@lt/*` and the database stays `life_tracker` for now.

## Before opening it to other people

- [ ] Look into [Durba, an e-learning company in Muscat, Oman](https://www.f6s.com/company/durba).
      Same Arabic word, related field.
- [ ] Check trademarks in the countries where it would launch.
- [ ] Check Google Play and social handles.
- [ ] Choose a domain. On 2026-12-10, durba.app and durba.io had no registration record and
      durba.com was taken.
