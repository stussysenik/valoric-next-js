# Design: v1 Product Foundation

## Architecture Overview

The v1 product follows a layered architecture where each layer only depends downward:

```
┌─────────────────────────────────────────────────────┐
│ 4. UI        Components, pages, client state         │  React 19
├─────────────────────────────────────────────────────┤
│ 3. API       Route handlers, Zod validation, auth   │  Next.js Routes
├─────────────────────────────────────────────────────┤
│ 2. DOMAIN    Types, state machines, invariants       │  Pure TS
│              repositories, business logic            │
├─────────────────────────────────────────────────────┤
│ 1. DATA      Prisma schema, Supabase, migrations     │  Database
└─────────────────────────────────────────────────────┘
```

**The domain layer has zero imports from layers 3 and 4.** This is the load-bearing
constraint. If a domain type imports from React or Next.js, the architecture is wrong.

## Domain Type Design

### Branded IDs

```typescript
// src/lib/domain/types.ts
type Brand<T, B> = T & { readonly __brand: B };
export type ProjectId = Brand<string, "ProjectId">;
export type SourceId = Brand<string, "SourceId">;
export type BuildId = Brand<string, "BuildId">;
export type PipelineId = Brand<string, "PipelineId">;
export type UserId = Brand<string, "UserId">;
export type LicenseId = Brand<string, "LicenseId">;
```

Every entity's ID is branded. Functions that expect `ProjectId` reject `SourceId` at
compile time. Zero runtime cost — the brand is erased at compile time.

### Project State Machine

```typescript
export type Project =
  | {
      readonly id: ProjectId;
      readonly _tag: "draft";
      readonly name: string;
      readonly description: string;
      readonly ownerId: UserId;
      readonly createdAt: string;
      readonly updatedAt: string;
    }
  | {
      readonly id: ProjectId;
      readonly _tag: "active";
      readonly name: string;
      readonly description: string;
      readonly ownerId: UserId;
      readonly createdAt: string;
      readonly updatedAt: string;
      readonly activatedAt: string;
    }
  | {
      readonly id: ProjectId;
      readonly _tag: "archived";
      readonly name: string;
      readonly description: string;
      readonly ownerId: UserId;
      readonly createdAt: string;
      readonly updatedAt: string;
      readonly archivedAt: string;
    };
```

Operations are typed to accept only the states they accept:

```typescript
function activate(project: Project & { _tag: "draft" }): Project & { _tag: "active" } { ... }
function archive(project: Project & { _tag: "active" }): Project & { _tag: "archived" } { ... }
function compileProject(project: Project & { _tag: "active" }, ...): Build { ... }
// compileProject(draftProject, ...) → compile error
// compileProject(archivedProject, ...) → compile error
```

### Build (Immutable)

```typescript
export interface Build {
  readonly _tag: "build";
  readonly id: BuildId;
  readonly projectId: ProjectId;
  readonly pipelineId: PipelineId;
  readonly sourceId: SourceId;
  readonly code: string;
  readonly format: string;
  readonly filename: string;
  readonly stats: {
    readonly nodeCount: number;
    readonly inputBytes: number;
    readonly outputLines: number;
    readonly passes: readonly string[];
  };
  readonly createdAt: string;
}
```

All fields readonly. No update functions. The only way to "change" a build is to
create a new one.

### Source (Input)

```typescript
export type SourceType =
  | "sql-ddl"
  | "prisma"
  | "json-schema"
  | "openapi"
  | "graphql"
  | "typescript"
  | "text-prompt";

export interface Source {
  readonly id: SourceId;
  readonly projectId: ProjectId;
  readonly type: SourceType;
  readonly name: string;
  readonly content: string; // raw text input
  readonly createdAt: string;
}
```

### Pipeline (Kernel Template)

```typescript
export interface Pipeline {
  readonly id: PipelineId;
  readonly name: string;
  readonly description: string;
  readonly category: "schema" | "api" | "database" | "types";
  readonly free: boolean;
  readonly priceCents: number | null;
  readonly graph: CompilerGraph; // the DAG definition
}
```

### IR (Compiler Intermediate Representation)

```typescript
export type IR =
  | { readonly type: "sql-ddl"; readonly tables: readonly TableIR[] }
  | {
      readonly type: "prisma";
      readonly models: readonly ModelIR[];
      readonly enums: readonly string[];
    }
  | { readonly type: "graphql"; readonly types: readonly TypeIR[] }
  | { readonly type: "json-schema"; readonly schema: JSONSchema }
  | {
      readonly type: "openapi";
      readonly paths: readonly PathIR[];
      readonly schemas: readonly SchemaIR[];
    }
  | {
      readonly type: "typescript";
      readonly interfaces: readonly InterfaceIR[];
      readonly typeAliases: readonly TypeAliasIR[];
    }
  | {
      readonly type: "component-spec";
      readonly name: string;
      readonly props: readonly PropIR[];
      readonly elements: readonly ElementIR[];
    }
  | { readonly type: "unknown"; readonly raw: string };
```

Every stage operation matches exhaustively. Adding a new IR variant without updating
every stage is a compile error.

### Compile Error (Discriminated Union)

```typescript
export type CompileError =
  | { readonly _tag: "CycleDetected"; readonly message: string }
  | { readonly _tag: "NoOutputNode"; readonly message: string }
  | {
      readonly _tag: "InvalidInput";
      readonly nodeId: NodeId;
      readonly message: string;
    }
  | {
      readonly _tag: "UnknownNodeKind";
      readonly nodeId: NodeId;
      readonly kind: string;
    }
  | {
      readonly _tag: "ParseError";
      readonly stage: string;
      readonly detail: string;
    }
  | { readonly _tag: "EmptyGraph"; readonly message: string };
```

### Result Type

```typescript
export type Result<T, E> =
  | { readonly _tag: "ok"; readonly value: T }
  | { readonly _tag: "err"; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { _tag: "ok", value };
}
export function err<E>(error: E): Result<never, E> {
  return { _tag: "err", error };
}
```

The compiler returns `Result<CompileResult, CompileError>`, never throws.

## Database Schema (Prisma)

```prisma
model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  status      String   @default("draft")
  ownerId     String
  activatedAt DateTime?
  archivedAt  DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  sources     Source[]
  builds      Build[]
}

model Source {
  id        String   @id @default(cuid())
  projectId String
  project   Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  type      String
  name      String
  content   String
  createdAt DateTime @default(now())
  builds    Build[]
}

model Build {
  id         String   @id @default(cuid())
  projectId  String
  project    Project  @relation(fields: [projectId], references: [id])
  pipelineId String
  sourceId   String
  source     Source   @relation(fields: [sourceId], references: [id])
  code       String
  format     String
  filename   String
  nodeCount  Int
  inputBytes Int
  outputLines Int
  passes     String[] // serialized JSON
  createdAt  DateTime @default(now())
}

model License {
  id        String    @id @default(cuid())
  userId    String
  productId String
  status    String    @default("active")
  validFrom DateTime  @default(now())
  validUntil DateTime?
  createdAt DateTime  @default(now())
}
```

**Why `String` for enums in the database:** Postgres enum types are painful to
migrate. CHECK constraints + TS types give us the same safety with easier migrations.
The domain layer parses DB strings into branded types at the boundary.

## Repository Pattern

```typescript
// src/lib/domain/repositories.ts
export interface ProjectRepository {
  create(input: CreateProjectInput): Promise<Project>;
  findById(id: ProjectId): Promise<Project | null>;
  findByOwner(ownerId: UserId): Promise<readonly Project[]>;
  update(id: ProjectId, patch: Partial<Project>): Promise<Project>;
  delete(id: ProjectId): Promise<boolean>;
}

export interface BuildRepository {
  create(input: CreateBuildInput): Promise<Build>;
  findById(id: BuildId): Promise<Build | null>;
  findByProject(projectId: ProjectId): Promise<readonly Build[]>;
}
```

The API layer depends on these interfaces, not on Prisma directly. This means:

- Tests can use in-memory implementations
- Switching databases means rewriting one file
- The domain logic never knows about Postgres

## API Route Structure

```
src/app/api/
  projects/
    GET/POST          — list/create projects
    [id]/
      GET/PATCH/DELETE — read/update/delete
      compile/POST     → compile source+pipeline → build
  sources/
    GET/POST          — list/create sources
    [id]/DELETE
  builds/
    GET               — list user's builds
    [id]/GET          — read build (for re-download)
  checkout/POST       — Stripe checkout (Zod-validated)
  credits/GET         — read credit balance
  credits/POST        — deduct credits (Zod-validated, atomic)
  webhooks/stripe/POST — Stripe webhooks (idempotent)
```

## Migration Strategy

The migration from "current state" to "v1 product" is incremental:

1. **Domain types first** — define types, no implementation changes yet
2. **Compiler IR** — replace string passing with typed IR (internal refactor)
3. **Mappings extraction** — move pure functions to `mappings.ts` (testable)
4. **API validation** — add Zod schemas to existing routes one at a time
5. **Database** — add Prisma, migrate from in-memory Map
6. **Custom node sync** — make inputs controlled components
7. **ts-to-zod fix** — implement the actual transformation
8. **Credit atomicity** — switch to atomic DB operation

Each step is independently shippable. The product works at every step.
