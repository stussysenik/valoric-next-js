# ADR-003: Schema Format Priority — Prisma First-Class

## Status

Accepted

## Context

Valoric supports multiple schema formats (SQL DDL, Prisma, JSON Schema, OpenAPI, GraphQL). We cannot invest equally in all formats. Priority must be set.

## Decision

**Prisma is first-class**. All other formats are equal second-class. Prisma gets:

- Best parser (most robust error handling)
- Most output targets (Zod, React, tRPC, API routes, Drizzle)
- Default selection in UI
- Documentation examples

## Rationale

- **Prisma is the most common ORM in the Next.js ecosystem**. Our primary framework is Next.js. Alignment is natural.
- **Prisma schema is expressive**. It captures relations, enums, defaults — everything needed for full-stack generation.
- **Prisma → X is the highest-value pipeline**. Converting Prisma to Zod, React components, tRPC routers, and API routes covers the most use cases.
- **Other formats are bridges**. SQL DDL → Prisma, OpenAPI → Prisma, JSON Schema → Prisma. Users can convert to Prisma and then use the full pipeline library.

## Consequences

- Prisma parser gets the most engineering attention
- Other parsers are simpler (convert to Prisma IR internally)
- Users with non-Prisma schemas get a "Convert to Prisma" suggestion
- We may lose users deeply invested in Drizzle or TypeORM (acceptable trade-off)

## Related

- ADR-001 (Schema-First Generation)
