# Spec: Testing

## ADDED Requirements

### Requirement: Unit Test Suite

The system SHALL have unit tests covering the compiler engine and all stage handlers.

#### Scenario: Parser tests pass

- **WHEN** running `npm test`
- **THEN** all input parser tests pass (SQL, Prisma, GraphQL, OpenAPI, JSON Schema, TypeScript)

#### Scenario: Generator tests pass

- **WHEN** running `npm test`
- **THEN** all output generator tests pass (TypeScript, Zod, Rust, Go, Python, SQL, etc.)

#### Scenario: Engine tests pass

- **WHEN** running `npm test`
- **THEN** the topological sort, error handling, and async dispatch tests pass

### Requirement: Pre-Commit Hooks

The system SHALL run quality checks before allowing commits.

#### Scenario: Lint check on commit

- **WHEN** a developer commits code with lint errors
- **THEN** the commit is blocked and lint errors are displayed

#### Scenario: Type check on commit

- **WHEN** a developer commits code with TypeScript errors
- **THEN** the commit is blocked and type errors are displayed

#### Scenario: Test check on commit

- **WHEN** a developer commits code that breaks existing tests
- **THEN** the commit is blocked and failing tests are displayed

### Requirement: CI Pipeline

The system SHALL run full quality checks on pull requests via GitHub Actions.

#### Scenario: PR triggers CI

- **WHEN** a pull request is opened or updated
- **THEN** GitHub Actions runs lint, typecheck, test, and build

#### Scenario: CI failure blocks merge

- **WHEN** CI checks fail on a pull request
- **THEN** the merge button is blocked until checks pass

#### Scenario: CI success allows merge

- **WHEN** all CI checks pass
- **THEN** the pull request can be merged

### Requirement: Coverage Thresholds

The system SHALL enforce minimum test coverage on critical code paths.

#### Scenario: Compiler coverage threshold

- **WHEN** coverage drops below 80% on `src/lib/compiler/`
- **THEN** the CI pipeline fails with a coverage report

#### Scenario: Overall coverage threshold

- **WHEN** overall coverage drops below 60%
- **THEN** the CI pipeline fails with a coverage report
