# Architecture

Feature modules with pure rules. Chosen on 2026-12-10 over plain Nest (rules get buried in
services) and layered/hexagonal (ports, tokens and one class per action cost files without
protecting anything here).

Rules marked ✓ are checked by `pnpm lint` (the `overrides` in `biome.json`).

## API (`apps/api/src`)

```
platform/            config, db client, http helpers, status check. No product logic.
modules/<area>/      one folder per life area (auth, prep, health, later habits...)
  <area>.module.ts
  <area>.schema.ts   Drizzle tables, in the area's own Postgres schema
  <feature>/         or flat, while the area is small
    <feature>.controller.ts   HTTP only: parse, call the service, return
    <feature>.service.ts      transactions and Drizzle queries
    <feature>.queries.ts      only when a read is big enough to bury the service
    <name>-rules.ts           pure functions: input in, decision out
    <name>-rules.test.ts
    <area>.api.test.ts        the real API against a real database
```

Rules:

1. **Decisions are pure functions.** If code decides something (is this due, what score, may this
   change), it goes in a plain function with no Nest, Drizzle or clock. The service loads data,
   calls the rule inside its transaction, and writes the result. A rule is never repeated in SQL
   without a comment pointing to the function. New rule files end in `-rules.ts`, on the web too, and
   can't import React, Next, Nest, Drizzle or the progress store ✓.
2. **Services use Drizzle directly.** No repository classes.
3. **An interface needs a reason:** two real implementations, or an external service we must fake.
4. **No pass-through layers.** A method that only forwards its arguments gets deleted.
5. **Request and response shapes live once**, in `packages/shared`: requests as zod schemas, because the
   API can't trust them, and responses as plain types, because web and API ship together.
6. **Modules call each other's exported services**, never each other's tables ✓. Only a `*.schema.ts` may
   import another, for a foreign key to `users`.
7. **Test the rules and the risky flows.** Skip tests that only check a mock was called. A new route that
   saves something personal gets a test that another account can't see or change it.

## Web (`apps/web/src`)

```
app/                 routes only: thin pages that compose features
features/<name>/     components, hooks and api calls for one feature
shared/              UI and helpers used in more than one place (features or pages)
```

Features don't import from each other, and `shared/` doesn't import from features or pages ✓. Shared code
moves to `shared/` once a second feature needs it.

A feature's styles live beside it in `<name>.css`, imported into the `features` layer by `globals.css`,
which keeps the theme and the styles that several features use. Feature styles win over shared ones, and
Tailwind's utilities win over both.

Facts about topics, problems and lists live in `packages/content`, where tests check them, not in the web
app.

Guide and problem content is static and must render when the API is down.
