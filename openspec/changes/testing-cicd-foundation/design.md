# Design: Testing & CI/CD Foundation

## Architecture

### Testing Stack

- **Vitest** — fast, Vite-native, compatible with Next.js toolchain
- **@testing-library/react** + **@testing-library/jest-dom** — component/UI tests
- **fast-check** — property-based testing for parser edge cases (SQL splitting, column splitting)
- **@vitejs/plugin-react** — required for Vitest to transform JSX in tests

### Why Vitest over Jest

- Zero-config for Vite/Next.js projects (this repo uses Next 16 with Turbopack)
- Native ESM, no babel config needed
- Faster iteration: no transform pipeline config
- Compatible with `jsdom` environment for component tests

### Test Organization

```
src/
├── lib/compiler/__tests__/
│   ├── engine.test.ts        ← topological sort, compile(), error paths
│   ├── input.test.ts         ← 6 parsers (SQL, Prisma, GraphQL, OpenAPI, JSON Schema, TS)
│   ├── process.test.ts       ← 5 passes (optimize, validate, transform, dedupe, flatten)
│   ├── output.test.ts        ← 9 generators (TS, Zod, SQL, hooks, client, Rust, Go, Python, JSON)
│   └── type-mappings.test.ts ← sqlToTS, sqlToZod, sqlToRust, sqlToGo, sqlToPython, etc.
├── lib/__tests__/
│   └── utils.test.ts         ← cn, formatCurrency, formatNumber
├── components/__tests__/
│   └── ui.test.tsx           ← button, card, badge render tests
```

### What Gets Tested (Critical Path Analysis)

| Module                       | LOC  | Test Priority | Rationale                                               |
| ---------------------------- | ---- | ------------- | ------------------------------------------------------- |
| `compiler/engine.ts`         | 97   | P0            | Core DAG traversal, cycle detection, error handling     |
| `compiler/stages/input.ts`   | 161  | P0            | 6 parsers with regex — highest bug surface              |
| `compiler/stages/output.ts`  | 707  | P0            | 9 generators + 12 type-mapping helpers — largest module |
| `compiler/stages/process.ts` | 146  | P1            | 5 transformation passes, naming convention logic        |
| `lib/utils.ts`               | 21   | P1            | Pure functions, trivial to test, high value-to-effort   |
| `components/ui/*`            | ~100 | P2            | Component render smoke tests                            |

### Property-Based Testing Targets

- `splitColumns()` — balanced parentheses invariant (DECIMAL(10,2) never splits inside parens)
- `parseSQLDDL` — round-trip: valid SQL always produces ≥0 tables, never throws
- `toConvention` — idempotency: `toConvention(toConvention(x, p), p) === toConvention(x, p)`
- `topologicalSort` — every edge source appears before target in output

### Coverage Thresholds

- **80%** on `src/lib/compiler/` — this is the product's core value
- **60%** overall — generous for a v0.1 with heavy UI code
- Enforced via Vitest's built-in `coverage.thresholds`

### Pre-Commit Hooks (Husky + lint-staged)

```
.pre-commit → npm run lint && npm run typecheck && npm test (changed files)
.lint-staged → prettier --write (only staged files)
```

- **lint**: ESLint flat config (already configured)
- **typecheck**: `tsc --noEmit` (already strict mode)
- **test**: `vitest run --changed` (only tests touching changed files)
- Parallel where possible, sequential gate (all must pass)

### CI Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
on: [pull_request]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4 # node 20
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:ci # vitest run --coverage
      - run: npm run build
```

### Script Additions to package.json

```json
"scripts": {
  "test": "vitest",
  "test:ci": "vitest run --coverage",
  "typecheck": "tsc --noEmit",
  "prepare": "husky"
}
```

## Decisions

### Decision: Vitest over Playwright (for now)

- Unit/integration tests cover the compiler (the critical path)
- E2E browser tests deferred to `testing-cicd-foundation` Phase 2 or the `realtime-preview-playground` change
- Playwright can be added later without architectural conflict

### Decision: `src/__tests__/` co-location

- Tests live next to source files, not a separate `tests/` directory
- Easier imports, clearer ownership, matches modern Next.js convention

### Decision: No Prettier config file

- ESLint handles formatting via `eslint-config-next`
- Prettier added only as a lint-staged formatter (no `.prettierrc`)
- Avoids config conflict between ESLint and Prettier

### Decision: Coverage enforcement at CI, not pre-commit

- Pre-commit runs `--changed` (fast, ~5s)
- CI runs full `--coverage` (authoritative, blocks merge on threshold breach)
- Pre-commit doesn't compute coverage (too slow for developer flow)

## Impact Summary

- **New files**: `vitest.config.ts`, `.github/workflows/ci.yml`, `.husky/pre-commit`, `.husky/commit-msg` (optional), `src/**/__tests__/*.test.ts(x)`
- **Modified**: `package.json` (scripts + devDeps), `README.md` (CI badge)
- **No source code changes** required — all compiler code is already testable (pure functions, no side effects)
