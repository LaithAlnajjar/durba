# Durba Prep: progress

Where the build stands. Updated with each finished piece; details are in the git log.

## Done

- **Visualizer.** Step-through player with play, scrub, speed, full screen, keyboard, editable input
  and a dry-run table made from the same steps.
- **Content checks.** `pnpm test` runs every Python and TypeScript block in the guides, every
  walkthrough against the code shown beside it, and checks internal links.

## Next

1. Problem bank.

## Decisions

- Walkthroughs live in `packages/viz/src/algorithms`: one file holds the code shown, the steps and an
  example. Steps are worked out at build time, so a guide loads no algorithm code until you edit the
  input.
- Guide code is checked through hidden blocks marked `check`. Excerpts are marked `fragment` and only
  parsed. Code with neither fails the tests.

## Needs you

- Nothing yet.
