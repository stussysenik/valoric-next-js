# Proposal: Testing & CI/CD Foundation

## Why

The codebase has zero tests. The compiler engine (the core value proposition) is entirely untested — a single regex change could silently break SQL parsing for all users. World-class open source projects require >80% coverage on critical paths and automated quality gates. This is foundational infrastructure that enables confident iteration.

## What Changes

- Add Vitest + React Testing Library + `@testing-library/jest-dom`
- Write unit tests for all compiler stages: input parsers, process passes, output generators
- Write integration tests for the `compile()` engine (DAG traversal, error handling)
- Add property-based tests for parser edge cases (using `fast-check`)
- Configure Husky pre-commit hooks: lint → typecheck → test (parallel)
- Add GitHub Actions CI: runs on PRs to `main`, full test suite + lint + typecheck + build
- Add `lint-staged` for formatting only changed files on commit
- Set coverage threshold: 80% on `src/lib/compiler/`, 60% overall
- Add CI status badge to README

## Capabilities

### New Capabilities

- `unit-testing` — Vitest test suite covering compiler engine, parsers, and generators
- `integration-testing` — End-to-end compile pipeline tests with realistic schemas
- `ci-pipeline` — GitHub Actions CI running lint, typecheck, test, and build on PRs
- `quality-gates` — Husky pre-commit hooks preventing broken commits

## Impact

- **Dependencies**: Add `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `fast-check`, `husky`, `lint-staged`
- **Config**: New `vitest.config.ts`, `.husky/` directory, `.github/workflows/ci.yml`
- **Coverage**: All new code in this and future changes must include tests
- **Time**: Pre-commit adds ~5-10s latency; CI adds ~1-2 min per PR
- **Confidence**: Enables fearless refactoring and regression-free iteration
