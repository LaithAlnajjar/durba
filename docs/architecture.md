# Architecture

Feature modules with pure rules. Chosen on 2026-12-10 over plain Nest (rules get buried in
services) and layered/hexagonal (ports, tokens and one class per action cost files without
protecting anything here).

## API (`apps/api/src`)

```
platform/            config, db client, http helpers, health. No product logic.
modules/<area>/      one folder per life area (auth, prep, later habits...)
  <area>.module.ts
  <area>.schema.ts   Drizzle tables, in the area's own Postgres schema
  <feature>/         or flat, while the area is small
    <feature>.controller.ts   HTTP only: parse, call the service, return
    <feature>.service.ts      transactions and Drizzle queries
    <feature>.queries.ts      only when a read is big enough to bury the service
    <rule>.ts                 pure functions: input in, decision out
    <rule>.test.ts
```

Rules:

1. **Decisions are pure functions.** If code decides something (is this due, what score, may this
   change), it goes in a plain function with no Nest, Drizzle or clock. The service loads data,
   calls the rule inside its transaction, and writes the result. A rule is never repeated in SQL
   without a comment pointing to the function.
2. **Services use Drizzle directly.** No repository classes.
3. **An interface needs a reason:** two real implementations, or an external service we must fake.
4. **No pass-through layers.** A method that only forwards its arguments gets deleted.
5. **Request and response shapes live once**, as zod schemas in `packages/shared`.
6. **Modules call each other's exported services**, never each other's tables.
7. **Test the rules and the risky flows.** Skip tests that only check a mock was called.

## Web (`apps/web/src`)

```
app/                 routes only: thin pages that compose features
features/<name>/     components, hooks and api calls for one feature
shared/              UI and helpers used by two or more features
```

Features don't import from each other; shared code moves to `shared/` once a second feature needs it.
Guide and problem content is static and must render when the API is down.
