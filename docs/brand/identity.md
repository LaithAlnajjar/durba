# Durba identity

Name and look chosen on 2026-12-10. There is no logo yet; the app icon is a placeholder window.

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
- **Buildings come from one kit** (`house.tsx`). New guides and topics need no new artwork.
- **Algorithms:** data in a line is seen from the street. Data that branches or spreads, such as trees
  and grids, is seen from above as a map.
- **Type:** Barlow Condensed for headings and labels, Atkinson Hyperlegible Next for reading, Overpass
  Mono for code, Cairo for Arabic. All are open source and served by the app.

**Home** (chosen on 2026-12-11, canvas page "Home page"):

- **Visitors** see one interview question, how much rain stays on the roofs. The houses are the input,
  the water is the answer, and the rest of the page follows that one problem.
- **Signed in**, home is one house with a window for each topic. It fills with light as you read, and
  your topic has the strongest contrast. What to do now stands beside it.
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
