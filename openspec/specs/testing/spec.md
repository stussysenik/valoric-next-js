# Spec: Testing & Quality Gates

> Unit tests for the compiler engine and all stage handlers, pre-commit hooks (lint + typecheck + test), a CI pipeline on PRs, and coverage thresholds. Quality gates are enforced automatically — no manual checklist.

## ADDED Requirements

### Requirement: Unit Test Suite

SHALL the system have unit tests covering the compiler engine, all stage handlers, type mappings, and domain invariants. Tests run via `npm test` (vitest).

#### Scenario: Input parser tests pass

- **WHEN** running `npm test`
- **THEN** all input parser tests pass (SQL, Prisma, GraphQL, OpenAPI, JSON Schema, TypeScript, component-spec)

#### Scenario: Output generator tests pass

- **WHEN** running `npm test`
- **THEN** all output generator tests pass (TypeScript, Zod, Rust, Go, Python, SQL, React components, etc.)

#### Scenario: Engine tests pass

- **WHEN** running `npm test`
- **THEN** the topological sort, error handling, and async dispatch tests pass

#### Scenario: Domain invariant tests pass

- **WHEN** running `npm test`
- **THEN** tests verify branded-ID mismatch, build immutability, and project state-machine transitions

#### Scenario: Every pure mapping function has a test

- GIVEN the type-mapping functions (`sqlToTS`, `prismaToZod`, etc.)
- WHEN the test suite runs
- THEN each exported mapping function has at least one pure-function unit test

---

### Requirement: Pre-Commit Hooks

SHALL quality checks run before every commit via Husky pre-commit hooks. A commit that fails any check is blocked.

#### Scenario: Lint check on commit

- **WHEN** a developer commits code with lint errors
- **THEN** the commit is blocked and lint errors are displayed

#### Scenario: Type check on commit

- **WHEN** a developer commits code with TypeScript errors
- **THEN** the commit is blocked and type errors are displayed

#### Scenario: Test check on commit

- **WHEN** a developer commits code that breaks existing tests
- **THEN** the commit is blocked and failing tests are displayed

#### Scenario: Only staged files are linted (fast)

- GIVEN the pre-commit hook
- THEN it runs lint only on staged files (via lint-staged), not the whole codebase

---

### Requirement: CI Pipeline on Pull Requests

SHALL a GitHub Actions workflow run the full quality gate (lint, typecheck, test, build) on every pull request. Merge is blocked until all checks pass.

#### Scenario: PR triggers CI

- **WHEN** a pull request is opened or updated
- **THEN** GitHub Actions runs lint, typecheck, test, and build

#### Scenario: CI failure blocks merge

- **WHEN** CI checks fail on a pull request
- **THEN** the merge button is blocked until checks pass

#### Scenario: CI success allows merge

- **WHEN** all CI checks pass
- **THEN** the pull request can be merged

---

### Requirement: Coverage Thresholds

SHALL the system enforce minimum test coverage. Falling below a threshold fails the CI pipeline.

#### Scenario: Compiler coverage threshold

- **WHEN** coverage on `src/lib/compiler/` drops below 80%
- **THEN** the CI pipeline fails with a coverage report

#### Scenario: Overall coverage threshold

- **WHEN** overall coverage drops below 60%
- **THEN** the CI pipeline fails with a coverage report

#### Scenario: Coverage report is published

- **WHEN** CI runs
- **THEN** a coverage report is produced (e.g., via vitest coverage + a GitHub check annotation)

---

### Requirement: Test Infrastructure

SHALL test helpers make it cheap to write new tests, and the suite run fast enough for pre-commit.

#### Scenario: Test helpers exist

- GIVEN the test directory
- THEN shared helpers exist: a `runEffect` helper for executing Effect stages, fixtures for sample schemas, and builders for constructing pipeline graphs in tests

#### Scenario: Full suite runs in under 30 seconds

- **WHEN** running `npm test` (no watch)
- **THEN** the suite completes in <30s on a developer machine (fast enough for pre-commit)
