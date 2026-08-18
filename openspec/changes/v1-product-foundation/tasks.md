# Tasks: v1 Product Foundation

## Implementation Order

Each task is independently verifiable. Order matters — later tasks depend on earlier ones.

### Phase 1: Domain Types (foundation, no behavior changes)

- [ ] 1.1. Create `src/lib/domain/types.ts` with branded ID types
- [ ] 1.2. Define `Project` as discriminated union (draft | active | archived)
- [ ] 1.3. Define `Source`, `SourceType`, `Pipeline`, `Build` types
- [ ] 1.4. Define `License`, `Product`, `Purchase`, `User` types
- [ ] 1.5. Define `IR` discriminated union with all 8 variants
- [ ] 1.6. Define `CompileError` discriminated union with all error variants
- [ ] 1.7. Define `Result<T, E>` type with `ok()` / `err()` constructors
- [ ] 1.8. Type-check passes with `strict: true`, zero `any` in domain/

### Phase 2: Compiler Refactor (internal, no API changes)

- [ ] 2.1. Create `src/lib/compiler/mappings.ts` — export all pure mapping functions
- [ ] 2.2. Move `sqlToTS`, `sqlToZod`, `sqlToRust`, `sqlToGo`, `sqlToPython` to mappings
- [ ] 2.3. Move `prismaToTS`, `prismaToZod`, `prismaToSQL` to mappings
- [ ] 2.4. Move `graphqlToTS`, `jsonSchemaTypeToTS`, `jsonSchemaTypeToSQL` to mappings
- [ ] 2.5. Add unit tests for each mapping function (direct, no graph needed)
- [ ] 2.6. Refactor `input.ts` to produce `IR` instead of `string`
- [ ] 2.7. Refactor `process.ts` to transform `IR` instead of `string`
- [ ] 2.8. Refactor `output.ts` to consume `IR` instead of `string`
- [ ] 2.9. Change `compile()` to return `Result<CompileResult, CompileError>`
- [ ] 2.10. Add exhaustiveness checks on all `IR` and `CompileError` matches
- [ ] 2.11. Update existing tests to use new typed API
- [ ] 2.12. Delete `ParsedData` interface (replaced by `IR`)

### Phase 3: ts-to-zod Kernel Fix

- [ ] 3.1. Implement TypeScript interface → Zod schema transformation
- [ ] 3.2. Implement TypeScript type alias → Zod union/literal
- [ ] 3.3. Handle nested object types, optional fields, arrays
- [ ] 3.4. Add tests: `interface User { id: number }` → `z.object({ id: z.number() })`
- [ ] 3.5. Add tests: `type Role = "admin" | "user"` → `z.enum(["admin", "user"])`
- [ ] 3.6. Wire into `output.ts` Zod generator (currently falls to `z.unknown()`)

### Phase 4: API Validation & Security

- [ ] 4.1. Add Zod schema to `POST /api/checkout` (kernelId or planId required)
- [ ] 4.2. Add Zod schema to `POST /api/credits` (positive integer amount)
- [ ] 4.3. Add Zod schema to `POST /api/graphs` (name, nodes, edges required)
- [ ] 4.4. Add Zod schema to `PUT /api/graphs` (id required)
- [ ] 4.5. Make credit deduction atomic (single upsert with constraint check)
- [ ] 4.6. Add idempotency to Stripe webhook (check event ID before insert)
- [ ] 4.7. Add `GET /api/projects` route (list user's projects)
- [ ] 4.8. Add `POST /api/projects` route (create project)
- [ ] 4.9. Add `POST /api/projects/[id]/compile` route (compile source → build)

### Phase 5: Custom Node State Sync

- [ ] 5.1. Make Input Node select a controlled component (onChange → updateNodeData)
- [ ] 5.2. Make Process Node select a controlled component
- [ ] 5.3. Make Output Node selects + filename input controlled
- [ ] 5.4. Verify compilation uses current node data (not stale initial values)
- [ ] 5.5. Test: change Input Node from "SQL DDL" to "Prisma" → compile uses Prisma parser

### Phase 6: License & Product Unification

- [ ] 6.1. Define single canonical `Product` type in `src/lib/domain/types.ts`
- [ ] 6.2. Update `src/lib/products.ts` to use canonical `Product` type
- [ ] 6.3. Update `src/lib/store.ts` to use canonical `Product` type
- [ ] 6.4. Update `src/lib/data.ts` to re-export or delete duplicate types
- [ ] 6.5. Fix `ownsProduct` to check both `status === "active"` AND `validUntil`
- [ ] 6.6. Update store page to use unified `Product` type
- [ ] 6.7. Grep for remaining `interface Product` / `type Product` duplicates

### Phase 7: Database Migration

- [ ] 7.1. Add Prisma schema with Project, Source, Build, License models
- [ ] 7.2. Define repository interfaces in `src/lib/domain/repositories.ts`
- [ ] 7.3. Implement Prisma-backed `ProjectRepository`
- [ ] 7.4. Implement Prisma-backed `BuildRepository`
- [ ] 7.5. Implement Prisma-backed `LicenseRepository`
- [ ] 7.6. Migrate `GET/POST/PUT /api/graphs` from in-memory Map to database
- [ ] 7.7. Add database constraint: `credits_used <= credits_per_month`
- [ ] 7.8. Run migration, verify existing data preserved

### Phase 8: Verification

- [ ] 8.1. Full type-check passes with zero errors
- [ ] 8.2. All existing tests pass (updated for new API)
- [ ] 8.3. New mapping tests pass (direct function tests)
- [ ] 8.4. ts-to-zod kernel produces real Zod schemas
- [ ] 8.5. API routes reject invalid input with 400
- [ ] 8.6. Credit deduction is atomic (concurrency test)
- [ ] 8.7. Webhook is idempotent (duplicate event test)
- [ ] 8.8. Custom node state syncs to compilation
- [ ] 8.9. `ownsProduct` correctly handles expired licenses
- [ ] 8.10. Zero `any` in domain/ and compiler/ directories
