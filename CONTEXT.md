# CONTEXT.md — Valoric Domain Model

> Ubiquitous language for the Valoric platform. Every term here has one meaning. If you use a term differently, you're wrong.
>
> **Scope:** this file describes the _shipped_ product. Future capabilities that are not yet built live in the [Future](#future) section at the bottom — they are explicitly out of scope until promoted.

---

## The Product

Valoric is a **schema→code generator**. A user picks a **Kernel**, pastes a **Source** (a schema or spec in some format), and compiles it into a typed **Build** they can download. The compiler is deterministic and runs client-side — same kernel + same source = same build, always.

The business model is a **Pro subscription**: free users get a limited number of builds; Pro users get unlimited builds and access to every kernel.

---

## Core Concepts

### Kernel

A pre-built transformation template. A kernel defines _what_ gets transformed _from_ and _to_: it has an input format, a series of processing passes, and an output format. Kernels are the products users choose between.

**Attributes**: id, name, description, category, status, pricing, inputHint, exampleInput, graph

**Categories**: `schema` · `api` · `database` · `types`

**Pricing**: `free` or `paid` (with `priceCents`)

**States**: `draft` → `published` → `deprecated`

> In code, "kernel" and "pipeline" are the same entity. The UI says "kernel"; the compiler graph and domain types say "pipeline." Don't introduce a third term.

### Source

A schema or specification that serves as input — the "raw material" for a build. A Source is plain text the user pastes in.

**Types**: `sql-ddl` · `prisma` · `json-schema` · `openapi` · `graphql` · `typescript` · `text-prompt` · `component-spec`

**Attributes**: id, projectId, type, name, content (raw text), createdAt

### Pipeline (the Kernel's graph)

A directed acyclic graph of Nodes that defines the transformation: Input → Process → Output. Each Kernel owns one Pipeline.

**Attributes**: id, name, description, category, graph (nodes + edges), pricing

**Invariant**: A Pipeline is a DAG. It has at least one output node. Edges reference only nodes that exist in the graph.

### Node

A single stage within a Pipeline. Three kinds:

- **Input Node**: Ingests a Source. Parses/normalizes it into an intermediate representation (IR).
- **Process Node**: Transforms the IR. Validates, optimizes, dedupes, applies naming conventions.
- **Output Node**: Produces the final artifact from the IR. Defines format, filename, conventions.

**Attributes**: id, kind, operation, config

### Build

A concrete output artifact produced by compiling a Kernel against a Source. A Build is immutable — once generated, it never changes. Users download Builds (as ZIP).

**Attributes**: id, projectId, pipelineId, sourceId, code, format, filename, stats, createdAt

**Invariant**: A Build is immutable. Never updated, only created.

### Compiler

The engine that executes a Pipeline against a Source to produce a Build. Runs client-side. Implemented as **Effect** stages composed in `Effect.gen` — every stage is `Effect<A, DomainError, never>`, so the whole pipeline is a pure, typed, fallible computation with no hidden I/O.

**Invariant**: The Compiler is deterministic. Same Kernel + same Source = same Build. Always. No exceptions.

---

## Commerce

### Pro Subscription

The sole commerce model. A user pays (via Stripe) for Pro, which unlocks:

- Unlimited builds (free users are capped — see Free Tier)
- Access to all kernels, including paid ones

**States**: `free` → `pro`

**Attributes** (Subscription): id, userId, status, stripePaymentId, createdAt

### Free Tier

Free users get a fixed number of builds (tracked client-side). When they hit the limit, they must upgrade to Pro to continue.

**Invariant**: `canBuild = isPro || buildCount < FREE_LIMIT`.

### Purchase

A transaction that upgrades a user to Pro. One successful checkout → one Purchase → Pro activated.

**Attributes**: id, userId, amountCents, currency, stripePaymentId, createdAt

> Pro activation is verified **server-side**: the success page retrieves the Stripe Checkout session and confirms `payment_status === "paid"` before flipping the flag. A user cannot activate Pro by editing localStorage.

---

## Platform

### Workspace

The user's area. Shows available kernels, the input/output panels, and the compile control.

### Editor

The compile surface — kernel selector, input textarea, output preview, compile button, download. The compile flow is an **XState** state machine: `idle → compiling → success | error`. This prevents double-submits and makes error/loading states explicit.

---

## Relationships

```
User ──selects──→ Kernel ──owns──→ Pipeline (graph)
                                    │
User ──pastes──→ Source ───────────┤
                                    │
                          Compiler (Effect stages)
                                    │
                                    └──produces──→ Build ──download──→ User

User ──pays──→ Purchase ──grants──→ Pro Subscription ──unlocks──→ all Kernels + unlimited Builds
```

---

## Invariants

1. A Build is immutable. Never updated, only created.
2. The Compiler is deterministic: same Kernel + same Source = same Build.
3. A Pipeline is a DAG with at least one output node.
4. Pro is activated only after server-side Stripe session verification.
5. A Kernel is either free or paid; paid kernels require Pro (or individual purchase — future).
6. Compiler stages are `Effect<A, DomainError, never>` — pure, no hidden I/O.

---

## Glossary

| Term     | Meaning                                                    | Don't confuse with                       |
| -------- | ---------------------------------------------------------- | ---------------------------------------- |
| Kernel   | A pre-built transformation template (the thing users pick) | "Kernel" in OS sense — different concept |
| Pipeline | The DAG graph inside a Kernel                              | CI/CD pipeline — different concept       |
| Build    | An immutable output artifact                               | `npm build` — different concept          |
| Source   | Input schema/spec (plain text)                             | Source code — different concept          |
| Compiler | The Effect-powered engine that produces a Build            | `tsc` — different concept                |
| Pro      | Paid subscription (unlimited builds, all kernels)          | "Pro" as in professional tier branding   |

---

## Future

These are real planned capabilities. **They are not built.** They exist here as a roadmap and to preserve terminology, but no code should implement them until they are promoted into the Core section above. Promoting one means: build it, then move its section up and update the Relationships/Invariants.

### AI Generation (Cerebras)

Unlike a deterministic Build, a Generation uses an LLM (Cerebras) to produce code from a natural-language prompt + optional Source. Non-deterministic — same input may yield different output. This is where the Effect `R` (requirements/dependencies) channel earns its keep: the generation stage needs a Cerebras service, unlike the pure compiler stages.

**Attributes**: id, projectId, prompt, model, tokensUsed, buildId, createdAt

### Visual Pipeline Editor (React Flow)

A graphical editor where users design their own Pipeline by connecting Nodes. Currently kernels are pre-built templates; the editor would let users compose custom ones.

### Organization & Seats

B2B teams. An Organization groups users and shares work. Seats are licensed slots billed per-seat.

**Roles**: `owner` · `admin` · `member` · `viewer`

### Store, Product, License

A marketplace where individual kernels (or kernel bundles) are browsed, purchased, and licensed — replacing the simple Pro-subscription model with per-product commerce.

**Product types**: Pipeline Product · Template Product · Credit Pack

> When the Store replaces the Pro model, the Commerce section gets rewritten. Until then, Pro Subscription is the only commerce model.
