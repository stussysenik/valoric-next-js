# Proposal: v1 Product Foundation

> **Language: TypeScript (Next.js 16, React 19).** Valoric is a compiler — not a
> generator. Every requirement here encodes the invariant that invalid output is
> unrepresentable before it reaches the user.

## Why

The current codebase is a collection of loosely-connected parts: a compiler engine,
a store with cart, a dashboard with mock-real data, Stripe placeholders. What it
lacks is a **product** — a coherent thing a user can sit down with, accomplish a
goal with, and come back to.

The original Valoric thesis is correct: apps are data (a typed IR), the canvas/text/
run are projections of one artifact, and a failed generation should be unrepresentable
— therefore unbillable. This repo has the bones of that (the DAG compiler, the 12
kernels) but the skeleton is held together with `string` and `JSON.parse`.

This change defines the **v1 product**: a deterministic code-generation platform
where a user creates a Project, feeds it Sources, compiles them through Pipelines
(Kernels), and exports Builds. Every entity is typed. Every state machine is encoded.
Every invariant is a compile-time fact.

## What Changes

### Domain Layer (`src/lib/domain/`)

- **Typed domain model**: `Project`, `Source`, `Pipeline`, `Build`, `Generation`,
  `Product`, `Purchase`, `License` — all as closed algebraic types
- **Branded ID types**: `ProjectId`, `SourceId`, `BuildId` — never mix them up
- **State machines as discriminated unions**: `Project` is `Draft | Active | Archived`,
  not a `status: string`
- **Invariant encoding**: `Build` is immutable by construction (readonly, no setters)

### Compiler Engine (`src/lib/compiler/`)

- **Real IR type**: a discriminated union instead of JSON string passing between stages
- **Exhaustive matching**: every stage operation is a compile-error if unhandled
- **Error as data**: `CompileError` is a discriminated union, not a thrown object
- **Extracted mappings**: `sqlToTS`, `prismaToZod`, etc. are pure exported functions,
  unit-testable in isolation

### Persistence Layer (`src/lib/db/`)

- **Database schema**: Prisma schema for all domain entities
- **Repository pattern**: data access through typed interfaces, not raw Supabase
  calls scattered across routes
- **Migration from in-memory**: the graph store Map → real database

### API Layer (`src/app/api/`)

- **Input validation**: Zod schemas on every route, no trust of `request.json()`
- **Error handling**: typed error responses, not `{ error: string }`
- **Idempotency**: webhook handlers deduplicate by event ID

### Store & Cart (`src/lib/store/`)

- **Single source of truth**: one `Product` type, not three
- **License validation**: `ownsProduct` checks expiration, not just status

## Capabilities

1. User creates a Project (typed, persisted, owned)
2. User adds Sources to a Project (schema/spec input, validated)
3. User selects a Pipeline (kernel template, free or purchased)
4. User compiles → deterministic Build produced (immutable, versioned)
5. User exports Build as ZIP download
6. User browses Store, purchases Products, receives Licenses
7. User returns to Dashboard, sees real data (builds, usage, history)

## Non-goals

- **No AI generation in v1**: the Cerebras integration is v2. Deterministic
  compilation is the product; AI is a future input method.
- **No visual node editor**: the DAG editor is demo-grade. The real UI is the
  Source → Pipeline → Build flow. Visual editing ships when the IR supports it.
- **No multi-tenancy or organizations**: single-user is the v1 scope.
- **No visual design surface / canvas**: this is not Figma. This generates code,
  not layouts. The original Valoric canvas is a different product.
- **No mobile app**: web-only for v1.

## Decision Dependencies

This spec depends on decisions that must be agreed before implementation:

| #      | Decision                                                                              | Status   | Impact                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-NJ-1 | **TypeScript as implementation language** — all domain types, compiler, and API in TS | agreed   | The original Valoric used Haxe; this repo is TS. TS's structural typing + discriminated unions can encode the closed-algebra laws if used strictly. |
| D-NJ-2 | **Prisma as ORM** — typed database client, migrations, schema-as-source-of-truth      | proposed | Replaces raw Supabase queries. Gives us typed DB access that matches the domain model.                                                              |
| D-NJ-3 | **Supabase for auth + database** — row-level security, real-time optional             | agreed   | Already wired. Domain layer sits on top.                                                                                                            |
| D-NJ-4 | **Branded types for all IDs** — `ProjectId` ≠ `BuildId` at the type level             | proposed | Prevents the most common domain bug: passing the wrong ID to the right function. Zero runtime cost.                                                 |
| D-NJ-5 | **IR as discriminated union, not JSON string** — type-safe compiler pipeline          | proposed | The single highest-leverage type change. Makes invalid IR unrepresentable.                                                                          |

## Success criteria

- A new developer reads `src/lib/domain/types.ts` and understands the entire
  product's data model without reading any implementation.
- The compiler cannot produce `export type Generated = unknown;` — that path
  is a compile error.
- All IDs are branded — `findProject(buildId)` is a type error.
- `Build` fields are readonly — `build.code = "x"` is a type error.
- Every API route validates input with Zod — `POST /api/checkout` with
  `{ "lol": true }` returns 400, not 500.
- Every state transition is exhaustive — `compile(archivedProject)` is a
  type error.
