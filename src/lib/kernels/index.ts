import type {
  CompilerGraph,
  PipelineCategory,
  PipelinePricing,
} from "../../domain/types";
import { createNodeId } from "../../domain/types";

// ─── Pipeline Templates ───────────────────────────────────────────────────────
// Each pipeline is a pre-built visual graph: Input → Process → Output.
// Users load one, paste their input, hit compile, and get generated code.
// These are the products people pay for.

export interface Kernel {
  id: string;
  name: string;
  description: string;
  category: PipelineCategory;
  /** Pipeline state machine: draft → published → deprecated */
  status: "draft" | "published" | "deprecated";
  /** Pricing — separate from status */
  pricing: PipelinePricing;
  /** The input format hint shown to users */
  inputHint: string;
  /** Example input that pre-fills the input panel */
  exampleInput: string;
  graph: CompilerGraph;
}

export const pipelines: Kernel[] = [
  // ── 1. SQL DDL → TypeScript ─────────────────────────────────────────────────
  {
    id: "sql-to-ts",
    name: "SQL → TypeScript Interfaces",
    description:
      "Paste CREATE TABLE statements. Get typed interfaces for every table. Maps SQL types to TypeScript automatically.",
    category: "database",
    status: "published",
    pricing: { kind: "free" },
    inputHint: "Paste CREATE TABLE DDL statements...",
    exampleInput: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name TEXT,
  created_at TIMESTAMP NOT NULL
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  body TEXT,
  author_id INTEGER NOT NULL,
  published BOOLEAN DEFAULT FALSE
);`,
    graph: {
      name: "SQL → TypeScript",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "sql-ddl",
          config: { label: "SQL DDL Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "typescript",
          config: { label: "TypeScript Output", filename: "db-types.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 2. SQL DDL → Zod Schemas ────────────────────────────────────────────────
  {
    id: "sql-to-zod",
    name: "SQL → Zod Validation Schemas",
    description:
      "Generate Zod schemas from your SQL DDL. Use them to validate API inputs with full type safety.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 299 },
    inputHint: "Paste CREATE TABLE DDL statements...",
    exampleInput: `CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  in_stock BOOLEAN DEFAULT TRUE
);`,
    graph: {
      name: "SQL → Zod",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "sql-ddl",
          config: { label: "SQL DDL Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "zod",
          config: { label: "Zod Output", filename: "schemas.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 3. Prisma → TypeScript ──────────────────────────────────────────────────
  {
    id: "prisma-to-ts",
    name: "Prisma → TypeScript Interfaces",
    description:
      "Convert your Prisma schema to standalone TypeScript interfaces. No runtime dependency on Prisma client.",
    category: "database",
    status: "published",
    pricing: { kind: "free" },
    inputHint: "Paste your Prisma schema...",
    exampleInput: `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String?
  posts Post[]
}

model Post {
  id       Int     @id @default(autoincrement())
  title    String
  body     String?
  author   User    @relation(fields: [authorId], references: [id])
  authorId Int
}`,
    graph: {
      name: "Prisma → TypeScript",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "prisma",
          config: { label: "Prisma Schema Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "transform",
          config: { label: "Transform Types", convention: "pascalCase" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "typescript",
          config: { label: "TypeScript Output", filename: "prisma-types.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 4. Prisma → Zod Schemas ─────────────────────────────────────────────────
  {
    id: "prisma-to-zod",
    name: "Prisma → Zod Validation Schemas",
    description:
      "Generate Zod schemas that match your Prisma models. Perfect for tRPC or Next.js API route validation.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 299 },
    inputHint: "Paste your Prisma schema...",
    exampleInput: `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String?
  role  String @default("user")
}`,
    graph: {
      name: "Prisma → Zod",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "prisma",
          config: { label: "Prisma Schema Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "transform",
          config: { label: "Transform Types", convention: "pascalCase" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "zod",
          config: { label: "Zod Output", filename: "prisma-schemas.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 5. JSON Schema → TypeScript ─────────────────────────────────────────────
  {
    id: "json-schema-to-ts",
    name: "JSON Schema → TypeScript",
    description:
      "Paste a JSON Schema. Get a fully typed TypeScript interface with optional/required fields.",
    category: "schema",
    status: "published",
    pricing: { kind: "free" },
    inputHint: "Paste your JSON Schema...",
    exampleInput: `{
  "title": "User",
  "type": "object",
  "required": ["id", "email"],
  "properties": {
    "id": { "type": "integer" },
    "email": { "type": "string" },
    "name": { "type": "string" },
    "age": { "type": "number" },
    "isActive": { "type": "boolean" },
    "tags": { "type": "array", "items": { "type": "string" } }
  }
}`,
    graph: {
      name: "JSON Schema → TypeScript",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "json-schema",
          config: { label: "JSON Schema Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "optimize",
          config: { label: "Optimize Types" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "typescript",
          config: { label: "TypeScript Output", filename: "schema-types.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 6. GraphQL → TypeScript ─────────────────────────────────────────────────
  {
    id: "graphql-to-ts",
    name: "GraphQL → TypeScript Types",
    description:
      "Paste your GraphQL schema. Get TypeScript interfaces for every type and enum.",
    category: "types",
    status: "published",
    pricing: { kind: "paid", priceCents: 499 },
    inputHint: "Paste your GraphQL type definitions...",
    exampleInput: `type User {
  id: ID!
  email: String!
  name: String
  role: Role!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  body: String
  author: User!
}

enum Role {
  ADMIN
  EDITOR
  VIEWER
}`,
    graph: {
      name: "GraphQL → TypeScript",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "graphql",
          config: { label: "GraphQL Schema Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "typescript",
          config: { label: "TypeScript Output", filename: "graphql-types.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 7. SQL DDL → Rust Structs ───────────────────────────────────────────────
  {
    id: "sql-to-rust",
    name: "SQL → Rust Structs",
    description:
      "Generate Rust structs from SQL DDL with serde support. Maps SQL types to Rust types automatically.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 499 },
    inputHint: "Paste CREATE TABLE DDL statements...",
    exampleInput: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name TEXT,
  created_at TIMESTAMP NOT NULL
);`,
    graph: {
      name: "SQL → Rust",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "sql-ddl",
          config: { label: "SQL DDL Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "rust",
          config: { label: "Rust Output", filename: "models.rs" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 8. SQL DDL → Go Structs ─────────────────────────────────────────────────
  {
    id: "sql-to-go",
    name: "SQL → Go Structs",
    description:
      "Generate Go structs from SQL DDL with JSON tags. Maps SQL types to Go types.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 499 },
    inputHint: "Paste CREATE TABLE DDL statements...",
    exampleInput: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name TEXT,
  created_at TIMESTAMP NOT NULL
);`,
    graph: {
      name: "SQL → Go",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "sql-ddl",
          config: { label: "SQL DDL Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "go",
          config: { label: "Go Output", filename: "models.go" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 9. SQL DDL → Python Dataclasses ─────────────────────────────────────────
  {
    id: "sql-to-python",
    name: "SQL → Python Dataclasses",
    description:
      "Generate Python dataclasses from SQL DDL. Includes Optional typing for nullable columns.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 499 },
    inputHint: "Paste CREATE TABLE DDL statements...",
    exampleInput: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name TEXT,
  created_at TIMESTAMP NOT NULL
);`,
    graph: {
      name: "SQL → Python",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "sql-ddl",
          config: { label: "SQL DDL Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Schema" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "python",
          config: { label: "Python Output", filename: "models.py" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 10. OpenAPI → API Client ────────────────────────────────────────────────
  {
    id: "openapi-to-client",
    name: "OpenAPI → TypeScript API Client",
    description:
      "Paste an OpenAPI 3.x spec. Get a typed API client with methods for every endpoint.",
    category: "api",
    status: "published",
    pricing: { kind: "paid", priceCents: 999 },
    inputHint: "Paste your OpenAPI 3.x JSON spec...",
    exampleInput: `{
  "openapi": "3.0.0",
  "info": { "title": "Pet Store API", "version": "1.0.0" },
  "paths": {
    "/pets": {
      "get": {
        "operationId": "listPets",
        "summary": "List all pets"
      },
      "post": {
        "operationId": "createPet",
        "summary": "Create a pet"
      }
    }
  },
  "components": {
    "schemas": {
      "Pet": {
        "type": "object",
        "required": ["id", "name"],
        "properties": {
          "id": { "type": "integer" },
          "name": { "type": "string" }
        }
      }
    }
  }
}`,
    graph: {
      name: "OpenAPI → API Client",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "openapi",
          config: { label: "OpenAPI Spec Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate",
          config: { label: "Validate Spec" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "api-client",
          config: { label: "API Client Output", filename: "api-client.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 11. Prisma → React Hooks ────────────────────────────────────────────────
  {
    id: "prisma-to-hooks",
    name: "Prisma → React Query Hooks",
    description:
      "Generate React data-fetching hooks for every model in your Prisma schema. Ready-to-use with any REST or tRPC API.",
    category: "database",
    status: "published",
    pricing: { kind: "paid", priceCents: 799 },
    inputHint: "Paste your Prisma schema...",
    exampleInput: `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String?
  posts Post[]
}

model Post {
  id       Int     @id @default(autoincrement())
  title    String
  authorId Int
}`,
    graph: {
      name: "Prisma → React Hooks",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "prisma",
          config: { label: "Prisma Schema Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "transform",
          config: { label: "Transform Types", convention: "camelCase" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "react-hooks",
          config: { label: "React Hooks Output", filename: "hooks.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 12. TypeScript → Zod ────────────────────────────────────────────────────
  {
    id: "ts-to-zod",
    name: "TypeScript → Zod Schemas",
    description:
      "Convert existing TypeScript interfaces to Zod schemas. No more writing validation by hand.",
    category: "types",
    status: "published",
    pricing: { kind: "paid", priceCents: 399 },
    inputHint: "Paste your TypeScript interfaces or types...",
    exampleInput: `interface User {
  id: number;
  email: string;
  name?: string;
  role: "admin" | "user";
  createdAt: Date;
}`,
    graph: {
      name: "TypeScript → Zod",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "typescript",
          config: { label: "TypeScript Input" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "transform",
          config: { label: "Transform to Zod" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "zod",
          config: { label: "Zod Output", filename: "schemas.ts" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("out-1") },
      ],
    },
  },

  // ── 13. Component Spec → React Component ────────────────────────────────────
  {
    id: "spec-to-component",
    name: "Component Spec → React Component",
    description:
      "Paste a JSON spec describing your UI. Get a production-ready React component with TypeScript props and Tailwind CSS.",
    category: "schema",
    status: "published",
    pricing: { kind: "paid", priceCents: 999 },
    inputHint: "Paste your component spec JSON...",
    exampleInput: `{
  "name": "PricingCard",
  "props": [
    { "name": "title", "type": "string", "required": true },
    { "name": "price", "type": "string", "required": true },
    { "name": "features", "type": "string[]", "required": true },
    { "name": "highlighted", "type": "boolean", "required": false, "default": "false" }
  ],
  "variant": "card",
  "elements": [
    { "type": "h3", "content": "{{title}}", "class": "text-xl font-bold" },
    { "type": "p", "content": "{{price}}", "class": "text-3xl font-extrabold" },
    {
      "type": "ul",
      "items": "{{features}}",
      "itemClass": "flex items-center gap-2 text-sm text-muted-foreground",
      "class": "space-y-3"
    },
    { "type": "button", "content": "Get Started", "class": "w-full mt-6" }
  ]
}`,
    graph: {
      name: "Component Spec → React",
      nodes: [
        {
          id: createNodeId("in-1"),
          kind: "input",
          operation: "component-spec",
          config: { label: "Component Spec" },
        },
        {
          id: createNodeId("proc-1"),
          kind: "process",
          operation: "validate-component",
          config: { label: "Validate Spec" },
        },
        {
          id: createNodeId("proc-2"),
          kind: "process",
          operation: "transform",
          config: { label: "Transform to IR", convention: "pascalCase" },
        },
        {
          id: createNodeId("out-1"),
          kind: "output",
          operation: "react-component",
          config: { label: "React Component", filename: "Component.tsx" },
        },
      ],
      edges: [
        { source: createNodeId("in-1"), target: createNodeId("proc-1") },
        { source: createNodeId("proc-1"), target: createNodeId("proc-2") },
        { source: createNodeId("proc-2"), target: createNodeId("out-1") },
      ],
    },
  },
];

// ─── Lookup ───────────────────────────────────────────────────────────────────

export function getPipeline(id: string): Kernel | undefined {
  return pipelines.find((k) => k.id === id);
}

export function getPipelinesByCategory(category: PipelineCategory): Kernel[] {
  return pipelines.filter((k) => k.category === category);
}

export function getFreePipelines(): Kernel[] {
  return pipelines.filter((k) => k.pricing.kind === "free");
}

export function getPaidPipelines(): Kernel[] {
  return pipelines.filter((k) => k.pricing.kind === "paid");
}

// Legacy aliases for backward compatibility
export const kernels = pipelines;
export const getKernel = getPipeline;
export const getKernelsByCategory = getPipelinesByCategory;
export const getFreeKernels = getFreePipelines;
export const getPaidKernels = getPaidPipelines;
