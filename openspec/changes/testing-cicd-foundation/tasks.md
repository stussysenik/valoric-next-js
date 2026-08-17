# Tasks: Testing & CI/CD Foundation

## Order of Execution

Tests first (prove the foundation), then hooks, then CI. Each task is independently verifiable.

---

### Task 1: Install Vitest + Testing Dependencies

**Files:** `package.json`

```bash
npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @vitejs/plugin-react fast-check
```

Verify: `npm ls vitest` shows installed version.

---

### Task 2: Create Vitest Config + Script

**Files:** `vitest.config.ts`, `package.json`

- Create `vitest.config.ts` with: `environment: 'node'` for compiler tests, `environment: 'jsdom'` via per-file `@vitest-environment jsdom` comment for component tests
- Add `test` and `test:ci` scripts to `package.json`
- Set coverage thresholds: 80% on `src/lib/compiler/`, 60% overall
- Configure `include: ['src/**/*.test.ts(x)']`
  Verify: `npx vitest --version` runs, config loads.

---

### Task 3: Write Compiler Engine Tests

**Files:** `src/lib/compiler/__tests__/engine.test.ts`
Test the public `compile()` function and its topological sort:

- Linear graph (input → process → output) produces correct `CompileResult`
- Multi-input graph gathers upstream context correctly
- Cycle detection throws `CompileError` with "Cycle detected"
- Missing output node throws `CompileError` with "No output node found"
- Unknown node kind throws with `nodeId`
- Root node receives `rawInput` as primary
- `stats.passes` records execution order
- Empty graph throws
  Verify: `npx vitest run src/lib/compiler/__tests__/engine.test.ts` → all pass.

---

### Task 4: Write Input Parser Tests

**Files:** `src/lib/compiler/__tests__/input.test.ts`
Test all 6 parsers:

- `parseSQLDDL`: extracts table names, columns; handles `IF NOT EXISTS`; skips CONSTRAINT/PRIMARY/FOREIGN/INDEX lines
- `parseSQLDDL` with `DECIMAL(10,2)`: parentheses-aware column splitting
- `parsePrismaSchema`: extracts models and enums; skips `//` comments and `@@` attributes
- `parseGraphQLSchema`: extracts object types and enums
- `parseOpenAPI`: extracts path keys and schema count
- `parseJSONSchema`: extracts title and definitions
- `parseTypeScriptTypes`: extracts interfaces and type aliases
- Each parser: invalid input returns a graceful fallback (no throw)
  Verify: `npx vitest run src/lib/compiler/__tests__/input.test.ts` → all pass.

---

### Task 5: Write Process Pass Tests

**Files:** `src/lib/compiler/__tests__/process.test.ts`
Test all 5 passes:

- `validatePass`: warns on SQL tables with no columns; warns on missing primary key; warns on GraphQL types with no fields
- `optimizePass`: deduplicates identical JSON Schema definitions; sets `optimized: true`
- `transformPass`: applies `pascalCase`/`camelCase`/`snake_case` naming to SQL tables and Prisma models
- `dedupePass`: sets `deduped: true`; passes through on invalid JSON
- `flattenPass`: sets `flattened: true`; passes through on invalid JSON
- Unknown operation returns input unchanged
  Verify: `npx vitest run src/lib/compiler/__tests__/process.test.ts` → all pass.

---

### Task 6: Write Output Generator Tests

**Files:** `src/lib/compiler/__tests__/output.test.ts`
Test all 9 generators return valid `CompileResult` with correct `format` and non-empty `code`:

- TypeScript generator: SQL→interfaces, Prisma→interfaces, GraphQL→enums+interfaces, JSON Schema→interface, OpenAPI→APIResponses
- Zod generator: SQL→`z.object`, Prisma→`z.object`, fallback→`z.unknown()`
- SQL generator: Prisma→`CREATE TABLE`, JSON Schema→`CREATE TABLE`
- React Hooks generator: SQL→`useXxx()` hook pattern
- API Client generator: OpenAPI→typed functions per endpoint
- Rust generator: SQL→`pub struct` with `#[derive(Debug, Clone, Serialize, Deserialize)]`
- Go generator: SQL→`type Xxx struct` with `json:` tags
- Python generator: SQL→`@dataclass class Xxx`
- JSON generator: round-trips parsed data
- Unknown format returns `.txt` extension with input as code
  Verify: `npx vitest run src/lib/compiler/__tests__/output.test.ts` → all pass.

---

### Task 7: Write Type Mapping Helper Tests

**Files:** `src/lib/compiler/__tests__/type-mappings.test.ts`
Test pure type-mapping functions (extracted or tested via generator output):

- `sqlToTS`: INT→number, VARCHAR→string, BOOL→boolean, TIMESTAMP→Date, JSON→Record, unknown→unknown
- `sqlToZod`: INT→`z.number().int()`, VARCHAR→`z.string()`, BOOL→`z.boolean()`, TIMESTAMP→`z.string().datetime()`
- `toPascalCase`: `user_accounts`→`UserAccounts`, `myTable`→`MyTable`
- `toSnakeCase`: `MyTable`→`my_table`, `userAccount`→`user_account`
- `graphqlToTS`: Int→number, String→string, ID→string, Boolean→boolean
  Note: Type-mapping helpers are currently module-private in `output.ts`. Either export them for testing, or test indirectly through generator output assertions (preferred — no source changes).
  Verify: `npx vitest run src/lib/compiler/__tests__/type-mappings.test.ts` → all pass.

---

### Task 8: Write Property-Based Tests (fast-check)

**Files:** `src/lib/compiler/__tests__/properties.test.ts`

- `splitColumns` parenthesis invariant: for any column string with balanced parens, splitting at depth-0 commas never breaks inside `(...)`
- `parseSQLDDL` totality: any string input produces valid JSON output (never throws)
- `toConvention` idempotency: applying the same convention twice equals applying once
- `topologicalSort` ordering: for every edge (u→v), index(u) < index(v) in result
  Verify: `npx vitest run src/lib/compiler/__tests__/properties.test.ts` → all pass.

---

### Task 9: Write Utility Function Tests

**Files:** `src/lib/__tests__/utils.test.ts`

- `cn`: merges classes, handles conditionals, deduplicates via tailwind-merge
- `formatCurrency`: 99→"$99", 1500→"$1,500", respects currency arg
- `formatNumber`: 999→"999", 1500→"1.5K", 2500000→"2.5M"
  Verify: `npx vitest run src/lib/__tests__/utils.test.ts` → all pass.

---

### Task 10: Write Component Render Tests (jsdom)

**Files:** `src/components/__tests__/ui.test.tsx`

- Button renders with text, accepts `onClick`
- Card renders children
- Badge renders with variant class
- Use `@vitest-environment jsdom` docblock at top of file
  Verify: `npx vitest run src/components/__tests__/ui.test.tsx` → all pass.

---

### Task 11: Add typecheck Script

**Files:** `package.json`

- Add `"typecheck": "tsc --noEmit"` script
  Verify: `npm run typecheck` passes with zero errors.

---

### Task 12: Configure Husky Pre-Commit Hook

**Files:** `.husky/pre-commit`

```bash
npx lint-staged
```

- Add `lint-staged` config to `package.json`:
  ```json
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"]
  }
  ```
- Add `"prepare": "husky"` script
- Install husky + lint-staged
  Verify: `git commit` with a lint error is blocked; clean commit passes.

---

### Task 13: Pre-Commit Runs Tests on Changed Files

**Files:** `.husky/pre-commit`
Extend to run vitest on changed test files:

```bash
npx lint-staged && npx vitest run --changed HEAD
```

- `--changed HEAD` only runs tests for uncommitted changes (fast, ~5s)
- Full suite runs in CI, not locally
  Verify: commit with failing test is blocked; commit with passing tests succeeds.

---

### Task 14: Create GitHub Actions CI Workflow

**Files:** `.github/workflows/ci.yml`

```yaml
name: CI
on:
  pull_request:
    branches: [main]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:ci
      - run: npm run build
```

Verify: Workflow file validates (use `act` or push to a test branch).

---

### Task 15: Verify Full Suite + Coverage Thresholds

**Files:** none (verification only)

- Run `npm run test:ci` — all tests pass
- Coverage report shows ≥80% on `src/lib/compiler/`
- Coverage report shows ≥60% overall
- If thresholds not met, add tests to the lowest-coverage module before proceeding
  Verify: `npm run test:ci` exits 0, coverage thresholds met.

---

### Task 16: Add CI Badge to README

**Files:** `README.md`
Add at top:

```markdown
![CI](https://github.com/valoric/valoric-next-js/actions/workflows/ci.yml/badge.svg)
```

Verify: Badge renders (or will render once repo is public and CI has run).

---

## Definition of Done

- [ ] `npm test` runs all tests in watch mode
- [ ] `npm run test:ci` runs with coverage, passes thresholds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] `git commit` is blocked if lint/typecheck/test fails
- [ ] `.github/workflows/ci.yml` exists and validates
- [ ] ≥80% coverage on `src/lib/compiler/`
- [ ] README has CI badge
