# CONTEXT.md — Valoric Domain Model

> Ubiquitous language for the Valoric platform. Every term here has one meaning. If you use a term differently, you're wrong.

---

## Core Concepts

### Project

The top-level unit of work. A user creates a Project to generate an application or code artifact. A Project owns Sources, Pipelines, Builds, and Generations. Every output traces back to exactly one Project.

**Attributes**: id, name, description, owner, createdAt, updatedAt, status

**States**: `draft` → `active` → `archived`

### Source

A schema or specification that serves as input. Sources are the "raw material" for generation. A Project has many Sources.

**Types**: `sql-ddl`, `prisma`, `json-schema`, `openapi`, `graphql`, `typescript`, `text-prompt`

**Attributes**: id, projectId, type, name, content (raw text), createdAt

### Pipeline (aka "Kernel")

A directed acyclic graph of Nodes that defines a transformation: Input → Process → Output. A Pipeline is a reusable template that can be applied to any compatible Source.

**Current name in codebase**: "Kernel" — these are the same thing. Migrate to "Pipeline" in user-facing language; "Kernel" internally for the compiler engine.

**Attributes**: id, name, description, category, graph (nodes + edges), free, priceCents

**States**: `draft`, `published`, `deprecated`

### Node

A single stage within a Pipeline. Three kinds:

- **Input Node**: Ingests a Source. Validates/normalizes it.
- **Process Node**: Transforms data. Maps types, optimizes, converts formats.
- **Output Node**: Produces the final artifact. Defines format, filename, conventions.

**Attributes**: id, kind, operation, config

### Build

A concrete output artifact produced by compiling a Pipeline against a Source. A Build is immutable — once generated, it never changes. Users download Builds.

**Attributes**: id, projectId, pipelineId, sourceId, code, format, filename, stats, createdAt

### Generation (AI)

An AI-powered build. Unlike a deterministic Pipeline compile, a Generation uses an LLM (Cerebras) to produce code from a natural-language prompt + optional Source. Generations are non-deterministic — same input may produce different output.

**Attributes**: id, projectId, prompt, model, tokensUsed, buildId, createdAt

---

## Commerce

### Product

Anything sellable in the Store. Three types:

- **Pipeline Product**: A premium Pipeline (kernel) sold as one-time purchase
- **Template Product**: A pre-built Project template (full app scaffold)
- **Credit Pack**: Bulk generation credits for AI-powered builds

### Purchase

A transaction where a user acquires a Product. Generates a License.

**Attributes**: id, userId, productId, amountCents, currency, stripePaymentId, createdAt

### License

Grants a user access to a Premium Product. One Purchase → one License. Licenses are perpetual for one-time products, time-bound for subscriptions.

**Attributes**: id, userId, productId, purchaseId, validFrom, validUntil (null = perpetual)

---

## User & Access

### User

A person who uses Valoric. Authenticated via Supabase Auth.

**Attributes**: id, email, name, avatarUrl, createdAt

### Organization

A team or company. Groups Users and shares Projects. B2B customers are Organizations.

**Attributes**: id, name, slug, ownerId, plan, createdAt

### Membership

A User's role within an Organization.

**Roles**: `owner`, `admin`, `member`, `viewer`

### Seat

A licensed slot within an Organization. Billed per-seat on team plans.

---

## Platform

### Workspace

A user's personal area. Contains their personal Projects (not tied to an Organization).

### Store

The marketplace where Products are browsed, purchased, and licensed.

### Dashboard

The user's control panel — shows Projects, Builds, Usage, Billing.

### Editor

The visual Pipeline editor (React Flow). Where users design compilation graphs.

### Compiler

The engine that executes a Pipeline against a Source. Produces a Build. Runs client-side (WebAssembly in future).

---

## Relationships

```
User ──owns──→ Project ──has──→ Source
                  │                 │
                  └──has──→ Pipeline (applied to Source)
                                │
                                └──produces──→ Build

User ──belongs to──→ Organization ──owns──→ Project

User ──makes──→ Purchase ──grants──→ License ──unlocks──→ Product

User ──creates──→ Generation (AI) ──produces──→ Build
```

---

## Invariants

1. A Build is immutable. Never updated, only created.
2. A Source belongs to exactly one Project.
3. A Pipeline is shared across all users (published) or private to one Project (draft).
4. A License is valid if `validUntil` is null OR `validUntil > now`.
5. A Project is either personal (Workspace) or organizational, never both.
6. The Compiler is deterministic: same Pipeline + same Source = same Build. Generations are exempt (non-deterministic by nature).

---

## Glossary

| Term       | Meaning                                                   | Don't confuse with                 |
| ---------- | --------------------------------------------------------- | ---------------------------------- |
| Pipeline   | A reusable transformation template (DAG of nodes)         | CI/CD pipeline — different concept |
| Kernel     | Internal name for the compiler engine's pipeline instance | OS kernel — different concept      |
| Build      | An immutable output artifact                              | `npm build` — different concept    |
| Source     | Input schema/spec                                         | Source code — different concept    |
| Generation | AI-powered (non-deterministic) build                      | Build — different concept          |
| Product    | A sellable item in the Store                              | Project — different concept        |
| License    | Grants access to a Product                                | Purchase — different concept       |
