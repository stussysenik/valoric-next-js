# Spec: v1 Product Foundation

## ADDED Requirements

### Requirement: Domain Model Is Closed

SHALL the domain model be expressible as closed algebraic types with no `any`, no
`unknown` types in domain logic, and no stringly-typed fields where a closed enum
exists.

#### Scenario: All domain types are importable from a single module

- GIVEN a developer needs to use `Project`, `Build`, `Source`, or `Pipeline`
- WHEN they import from `@/lib/domain/types`
- THEN all domain types are available from that single module

#### Scenario: No `any` in domain types

- GIVEN the domain types in `src/lib/domain/types.ts`
- WHEN the TypeScript compiler runs with `strict: true`
- THEN zero errors are produced and no `any` appears in the domain type definitions

#### Scenario: ID types are branded

- GIVEN `const id: ProjectId = "proj_123" as ProjectId`
- WHEN a function expects `BuildId`
- THEN passing `id` produces a compile-time type error

---

### Requirement: Project State Machine

SHALL `Project` be a discriminated union where state transitions are encoded in the
type system, preventing operations on wrong states.

#### Scenario: Draft project can be activated

- GIVEN a `Project` with `status: "draft"`
- WHEN `activate(project)` is called
- THEN the result is a `Project` with `status: "active"`

#### Scenario: Archived project cannot be compiled against

- GIVEN a `Project` with `status: "archived"`
- WHEN `compileProject(project, source, pipeline)` is called
- THEN the call produces a compile-time type error (archived projects are not
  assignable to `ActiveProject`)

#### Scenario: Cannot skip states

- GIVEN a `Project` with `status: "draft"`
- WHEN `archive(project)` is called directly (without activating first)
- THEN the call produces a compile-time type error

---

### Requirement: Build Immutability

SHALL all fields of `Build` be `readonly`, preventing mutation after creation.

#### Scenario: Build fields cannot be reassigned

- GIVEN a `Build` instance
- WHEN attempting `Build.code = "modified"`
- THEN a compile-time error is produced ("Cannot assign to 'code' because it is
  a read-only property")

#### Scenario: Build cannot be updated, only created

- GIVEN the domain types
- WHEN searching for `updateBuild` or `setBuild` or `mutateBuild`
- THEN no such function exists in the domain layer (only `createBuild`)

---

### Requirement: Compiler IR Is Typed

SHALL the compiler pipeline use a typed `IR` discriminated union, not JSON strings,
as the intermediate representation between stages.

#### Scenario: Input stage produces typed IR

- GIVEN a raw SQL DDL string
- WHEN `parseInput("sql-ddl", raw)` is called
- THEN the result is `IR & { type: "sql-ddl" }`, not a `string`

#### Scenario: Process stage transforms typed IR

- GIVEN a typed `IR` value
- WHEN `runProcessStage(node, ir)` is called
- THEN the result is also a typed `IR` (possibly a different variant)

#### Scenario: Output stage consumes typed IR

- GIVEN a typed `IR` value
- WHEN `runOutputStage(node, ir)` is called
- THEN the result is `CompileResult`

#### Scenario: Unknown IR variant is a compile error

- GIVEN a function that pattern-matches the `IR` union
- WHEN a developer adds a new `IR` variant but does not update the matcher
- THEN the TypeScript compiler reports an error (exhaustiveness check)

---

### Requirement: Compiler Mappings Are Pure

SHALL all type-mapping functions (`sqlToTS`, `prismaToZod`, `graphqlToTS`, etc.) be
exported pure functions, testable in isolation without constructing a full compiler
graph.

#### Scenario: `sqlToTS` is directly importable

- GIVEN a test file
- WHEN importing `{ sqlToTS }` from `@/lib/compiler/mappings`
- THEN the import succeeds and the function is callable with a string argument

#### Scenario: `sqlToTS("INT")` returns `"number"`

- GIVEN the mapping function
- WHEN called with `"INT"`
- THEN it returns `"number"`

#### Scenario: `sqlToTS` has no side effects

- GIVEN `sqlToTS`
- WHEN called 1000 times with the same input
- THEN it returns the same result and produces no I/O

---

### Requirement: Compile Errors Are Typed

SHALL `CompileError` be a discriminated union, and `compile()` return a
`Result<CompileResult, CompileError>` rather than throwing.

#### Scenario: Error type is narrowable

- GIVEN a `CompileError` value
- WHEN pattern-matching on `error._tag`
- THEN the compiler narrows to the specific error variant (e.g., `CycleDetected`,
  `NoOutputNode`, `InvalidInput`)

#### Scenario: `compile` does not throw

- GIVEN any valid or invalid graph and input
- WHEN `compile(graph, input)` is called
- THEN it never throws an exception — errors are returned as values

#### Scenario: All error variants are handled

- GIVEN a function that handles `CompileError`
- WHEN a new error variant is added to the union
- THEN the compiler forces the handler to be updated (exhaustiveness)

---

### Requirement: API Input Validation

SHALL every API route validate its input with a Zod schema before processing.

#### Scenario: Checkout rejects invalid input

- GIVEN `POST /api/checkout` with body `{ "invalid": "data" }`
- WHEN the route handler runs
- THEN it returns 400 with a structured error body, not 500

#### Scenario: Checkout accepts valid kernel purchase

- GIVEN `POST /api/checkout` with body `{ "kernelId": "sql-to-rust" }`
- WHEN the route handler runs
- THEN it proceeds to create a Stripe session

#### Scenario: Credits endpoint rejects negative amounts

- GIVEN `POST /api/credits` with body `{ "amount": -100 }`
- WHEN the route handler runs
- THEN it returns 400 (negative amounts are not valid credit deductions)

#### Scenario: Credits endpoint rejects non-integer amounts

- GIVEN `POST /api/credits` with body `{ "amount": 1.5 }`
- WHEN the route handler runs
- THEN it returns 400 (credits must be whole numbers)

---

### Requirement: Credit Deduction Is Atomic

SHALL credit deduction use an atomic database operation to prevent overdraft under
concurrency.

#### Scenario: Concurrent deductions respect the limit

- GIVEN a user with 10 credits remaining
- WHEN two concurrent requests each deduct 6 credits
- THEN exactly one succeeds and one fails with "insufficient credits"

#### Scenario: Credits never go negative

- GIVEN any sequence of credit operations
- WHEN querying a user's `credits_used`
- THEN it never exceeds `credits_per_month`

---

### Requirement: Webhook Idempotency

SHALL the Stripe webhook handler deduplicate events to prevent duplicate license
creation.

#### Scenario: Duplicate webhook event is ignored

- GIVEN a `checkout.session.completed` event with ID `evt_123`
- WHEN the webhook handler processes it twice
- THEN only one license is created (the second is a no-op)

#### Scenario: Different events are processed independently

- GIVEN two different webhook events
- WHEN both are processed
- THEN both produce their respective side effects

---

### Requirement: Product Type Unification

SHALL there be exactly one `Product` type in the codebase, used by the store,
catalog, and checkout.

#### Scenario: Store page uses canonical Product type

- GIVEN `src/app/store/page.tsx`
- WHEN it renders product cards
- THEN it imports `Product` from `@/lib/domain/types` (or `@/lib/products` which
  re-exports it)

#### Scenario: No duplicate Product interfaces exist

- GIVEN the codebase
- WHEN grepping for `interface Product` or `type Product`
- THEN exactly one definition exists (excluding test mocks)

---

### Requirement: License Validation Checks Expiration

SHALL `ownsProduct` check both status and expiration date.

#### Scenario: Expired license is not owned

- GIVEN a license with `status: "active"` but `validUntil: "2020-01-01"`
- WHEN `ownsProduct(productId)` is called
- THEN it returns `false`

#### Scenario: Perpetual license is always owned (if active)

- GIVEN a license with `status: "active"` and `validUntil: null`
- WHEN `ownsProduct(productId)` is called
- THEN it returns `true`

#### Scenario: Canceled license is not owned

- GIVEN a license with `status: "canceled"` and `validUntil: null`
- WHEN `ownsProduct(productId)` is called
- THEN it returns `false`

---

### Requirement: ts-to-zod Kernel Produces Real Output

SHALL the `ts-to-zod` kernel generate Zod schemas from TypeScript interfaces, not
fall through to `z.unknown()`.

#### Scenario: TypeScript interface generates Zod schema

- GIVEN the input `interface User { id: number; email: string; name?: string; }`
- WHEN compiled through the `ts-to-zod` kernel
- THEN the output contains `z.object({ id: z.number(), email: z.string(), name: z.string().optional() })`

#### Scenario: TypeScript type alias generates Zod schema

- GIVEN the input `type Role = "admin" | "user"`
- WHEN compiled through the `ts-to-zod` kernel
- THEN the output contains `z.enum(["admin", "user"])`

---

### Requirement: Custom Node State Syncs to Compilation

SHALL changes to input/select values in custom nodes update the node's data in
React Flow, so that compilation uses the current values.

#### Scenario: Selecting a new operation updates node data

- GIVEN an Input Node with operation "sql-ddl"
- WHEN the user selects "Prisma Schema" from the dropdown
- THEN the node's `data.operation` becomes `"prisma"` and compilation uses
  "prisma" as the input parser

#### Scenario: Editing the filename updates node data

- GIVEN an Output Node with filename "output.ts"
- WHEN the user changes the filename field to "types.ts"
- THEN the node's `data.filename` becomes `"types.ts"` and the compilation
  result uses that filename
