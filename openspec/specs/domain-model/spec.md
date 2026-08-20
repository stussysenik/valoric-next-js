# Spec: Domain Model

> The closed, immutable, branded type system that every other spec builds on. This spec is the contract for `@/domain/types.ts` (and any re-exports). No other module may define a duplicate of these types.

## ADDED Requirements

### Requirement: Domain Types Are Closed and Importable

SHALL all domain types be importable from a single module (`@/domain/types.ts`), expressed as closed algebraic types with no `any`, no `unknown` in domain logic, and no stringly-typed fields where a closed enum exists.

#### Scenario: All domain types are importable from a single module

- GIVEN a developer needs `Project`, `Build`, `Source`, `Pipeline`, `Kernel`, or `User`
- WHEN they import from `@/domain/types`
- THEN all domain types are available from that single module

#### Scenario: No `any` in domain types

- GIVEN the domain types in `src/domain/types.ts`
- WHEN the TypeScript compiler runs with `strict: true`
- THEN zero errors are produced and no `any` appears in the domain type definitions

#### Scenario: Stringly-typed fields are rejected

- GIVEN a domain type that represents a finite set of states (e.g., kernel category)
- WHEN a developer writes it as `category: string`
- THEN the type is instead a closed union (`"schema" | "api" | "database" | "types"`)

---

### Requirement: ID Types Are Branded

SHALL every entity ID be a branded type so that IDs for different entities are not interchangeable at compile time.

#### Scenario: ProjectId is not assignable to BuildId

- GIVEN `const id: ProjectId = "proj_123" as ProjectId`
- WHEN a function expects `BuildId`
- THEN passing `id` produces a compile-time type error

#### Scenario: Branded IDs carry their base type

- GIVEN a `ProjectId` value
- WHEN used in string interpolation or `.startsWith()`
- THEN it behaves as the underlying string (branding is erasable at runtime)

---

### Requirement: Project Is a Discriminated Union State Machine

SHALL `Project` be a discriminated union where state transitions are encoded in the type system, preventing operations on wrong states. States: `draft` → `active` → `archived`.

#### Scenario: Draft project can be activated

- GIVEN a `Project` with `status: "draft"`
- WHEN `activate(project)` is called
- THEN the result is a `Project` with `status: "active"`

#### Scenario: Archived project cannot be compiled against

- GIVEN a `Project` with `status: "archived"`
- WHEN `compileProject(project, source, pipeline)` is called
- THEN the call produces a compile-time type error (archived projects are not assignable to `ActiveProject`)

#### Scenario: Cannot skip states

- GIVEN a `Project` with `status: "draft"`
- WHEN `archive(project)` is called directly (without activating first)
- THEN the call produces a compile-time type error

---

### Requirement: Build Immutability

SHALL all fields of `Build` be `readonly`, preventing mutation after creation. A Build is never updated, only created.

#### Scenario: Build fields cannot be reassigned

- GIVEN a `Build` instance
- WHEN attempting `build.code = "modified"`
- THEN a compile-time error is produced ("Cannot assign to 'code' because it is a read-only property")

#### Scenario: Build cannot be updated, only created

- GIVEN the domain types and the data-access layer
- WHEN searching for `updateBuild`, `setBuild`, or `mutateBuild`
- THEN no such function exists (only `createBuild`)

---

### Requirement: Kernel and Pipeline Are the Same Entity

SHALL "kernel" and "pipeline" be one type. The UI presents it as "Kernel"; the compiler graph and domain types use "Pipeline." No third term exists.

#### Scenario: No third term in domain types

- GIVEN the codebase
- WHEN grepping for a type that is neither `Kernel` nor `Pipeline` but represents a transformation template
- THEN zero results exist

#### Scenario: Pipeline is a DAG

- GIVEN a `Pipeline` value
- WHEN its `graph` is validated
- THEN it is a directed acyclic graph with at least one output node, and all edges reference nodes that exist in the graph

---

### Requirement: Source Types Are a Closed Union

SHALL `Source.type` be a closed union of the supported input formats, not a free string.

#### Scenario: All source types are enumerated

- GIVEN the `SourceType` union
- THEN it includes exactly: `sql-ddl`, `prisma`, `json-schema`, `openapi`, `graphql`, `typescript`, `text-prompt`, `component-spec`

#### Scenario: Unhandled source type is a compile error

- GIVEN a function that pattern-matches `SourceType`
- WHEN a new source type is added to the union but not the matcher
- THEN the TypeScript compiler reports an exhaustiveness error

---

### Requirement: Commerce Types Encode the Pro Model

SHALL the commerce types encode exactly one model: a Pro subscription that unlocks unlimited builds and all kernels. The Free Tier is a build-count gate, not a separate subscription.

#### Scenario: Subscription has two states

- GIVEN the `Subscription` type
- THEN its `status` is `"free" | "pro"` and no other value is valid

#### Scenario: canBuild invariant is expressible

- GIVEN a user's subscription and build count
- WHEN evaluating `canBuild`
- THEN it is `subscription.status === "pro" || buildCount < FREE_LIMIT`

#### Scenario: Pro activation is server-verified

- GIVEN a `Purchase` record
- THEN it carries a `stripePaymentId` and Pro is granted only after server-side session verification (`payment_status === "paid"`)

---

### Requirement: Error Types Are Discriminated Unions

SHALL every domain error (compiler errors, auth errors, billing errors) be a discriminated union with a `_tag` field, not a class hierarchy or thrown exceptions.

#### Scenario: Compiler errors are narrowable

- GIVEN a `CompileError` value
- WHEN pattern-matching on `error._tag`
- THEN the compiler narrows to the specific variant (`CycleDetected`, `NoOutputNode`, `InvalidInput`, `ParseError`, `MappingError`)

#### Scenario: Auth errors are narrowable

- GIVEN an `AuthError` value
- WHEN pattern-matching on `error._tag`
- THEN the compiler narrows to `InvalidCredentials`, `SessionExpired`, `OAuthDenied`, or `UserNotFound`
