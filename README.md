# Durba

Durba (دربة) is Arabic for habit, and the skill that comes from practice. It is a personal platform for
learning and life improvement, built on the idea that you get good at something by returning to it. The
first module is **Durba Prep**, for interviews: guides, a problem bank with step-through visualizations,
spaced review and company tags.

## Run it

Needs Node 24, pnpm 10 and Docker.

```bash
pnpm install
pnpm setup:env                                  # writes local .env files with a fresh secret
pnpm dev                                        # web: http://127.0.0.1:3100
```

`pnpm dev` starts Postgres in Docker and applies any migrations the database hasn't had yet before it
starts the web app and the API. If a migration fails, it stops there and says why. `pnpm db:migrate` does
the migration step on its own.

Open http://127.0.0.1:3100, not localhost: Next listens on IPv4 only. Create your account at `/register`. If you forget the password, `pnpm user:create -- --email you@example.com`
sets a new one.

| Port | Service                                             |
| ---- | --------------------------------------------------- |
| 3100 | Web (Next.js)                                       |
| 4100 | API (NestJS), reached through the web app at `/api` |
| 5442 | Postgres                                            |

`pnpm db:backup` saves the dev database to `backups/`, one file a day. For production stacks,
`scripts/backup-db.sh` creates verified dumps and `scripts/restore-db.sh` restores one cleanly — see
[Self-hosting & production deployment](docs/deployment.md).

## Check it

`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. `pnpm test` needs `python3` (for the Python
code blocks in the guides) and Postgres (`pnpm db:up`), using a database of its own,
`life_tracker_test`. `pnpm test:e2e` runs the Playwright browser tests against the web app. After changing a `*.schema.ts` file, run `pnpm db:generate` and commit the
migration.

## Write a guide

Add `packages/content/guides/<topic>/<order>-<slug>.mdx`. Topics are listed in
`packages/content/src/curriculum.ts`. Bad names or missing frontmatter fail the build.

Code in a guide has to run. After each `python` or `typescript` block, add a block marked `check` with
assertions. Readers never see it. Mark an excerpt that can't run alone as `fragment`.

````md
```python check
assert has_duplicate([4, 7, 1, 7]) is True
```
````

`<Visualizer algo="has-duplicate" />` adds a walkthrough from `packages/viz/src/algorithms`.

A finished topic also has:

- `packages/content/guides/<topic>/cheat-sheet.mdx`, with its patterns in the frontmatter. They feed the
  topic page, the cheat sheet and the page with all patterns.
- `packages/content/practice/<topic>.ts`, with its problems, our summaries and what each one teaches.

## Docs

- [Self-hosting & production deployment](docs/deployment.md)
- [Identity: Durba](docs/brand/identity.md)
- [Architecture](docs/architecture.md)
- [Interview prep progress](docs/interview-prep/PROGRESS.md)
- [Interview prep requirements](docs/interview-prep/REQUIREMENTS.md)

## Licence

[MIT](LICENSE). Third-party problem data (MIT) and bundled fonts (SIL OFL 1.1) keep their own
notices, in [Third-party notices](THIRD_PARTY_NOTICES.md).

---

Built by [Laith Alnajjar](https://github.com/LaithAlnajjar).
