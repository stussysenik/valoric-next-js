import { describe, it, expect } from "vitest";
import { runOutputStage as _runOutputStage } from "../stages/output";
import type { CompilerGraph, CompilerNode, ProcessedIR } from "../types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runOutputStage = (
  node: CompilerNode,
  ir: ProcessedIR,
  graph: CompilerGraph,
  passes: readonly string[],
) => runEffect(_runOutputStage(node, ir, graph, passes));

function makeGraph(name = "test"): CompilerGraph {
  return { name, nodes: [], edges: [] };
}

function makeNode(operation: string, config: Record<string, string> = {}) {
  return {
    id: createNodeId("out"),
    kind: "output" as const,
    operation,
    config,
  } as unknown as CompilerNode;
}

describe("runOutputStage()", () => {
  const passes: string[] = ["input:sql-ddl"];

  describe("TypeScript generator", () => {
    it("generates interfaces from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: true, isPrimary: false },
              {
                name: "name",
                type: "VARCHAR(100)",
                nullable: true,
                isPrimary: false,
              },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("typescript");
      expect(result.value.code).toContain("export interface Users");
      expect(result.value.code).toContain("id?: number");
      expect(result.value.code).toContain("name?: string");
    });

    it("generates interfaces from Prisma", () => {
      const ir: ProcessedIR = {
        kind: "prisma",
        models: [
          {
            name: "Post",
            fields: [
              {
                name: "id",
                type: "Int",
                nullable: false,
                isArray: false,
                isId: true,
              },
              {
                name: "title",
                type: "String",
                nullable: false,
                isArray: false,
                isId: false,
              },
            ],
          },
        ],
        enums: [],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.code).toContain("export interface Post");
      expect(result.value.code).toContain("id: number");
      expect(result.value.code).toContain("title: string");
    });

    it("generates interfaces from JSON Schema", () => {
      const ir: ProcessedIR = {
        kind: "json-schema",
        schema: {
          title: "User",
          properties: [
            { name: "id", type: "number", isArray: false },
            { name: "email", type: "string", isArray: false },
          ],
          required: ["id", "email"],
        },
        optimized: false,
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("typescript", { filename: "user-types.ts" }),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.filename).toBe("user-types.ts");
      expect(result.value.code).toContain("export interface User");
      expect(result.value.code).toContain("id: number");
      expect(result.value.code).toContain("email: string");
    });

    it("generates enums from GraphQL", () => {
      const ir: ProcessedIR = {
        kind: "graphql",
        types: [
          {
            name: "Role",
            kind: "enum",
            fields: [
              { name: "ADMIN", type: "ADMIN", required: true },
              { name: "USER", type: "USER", required: true },
            ],
          },
          {
            name: "User",
            kind: "object",
            fields: [
              { name: "id", type: "ID", required: true },
              { name: "role", type: "Role", required: true },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.code).toContain("export enum Role");
      expect(result.value.code).toContain("export interface User");
    });
  });

  describe("Zod generator", () => {
    it("generates Zod schemas from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
              {
                name: "email",
                type: "VARCHAR(100)",
                nullable: false,
                isPrimary: false,
              },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(makeNode("zod"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.code).toContain('import { z } from "zod"');
      expect(result.value.code).toContain(
        "export const UsersSchema = z.object({",
      );
      expect(result.value.code).toContain("z.number().int()");
      expect(result.value.code).toContain("z.string()");
    });

    it("generates Zod schemas from Prisma", () => {
      const ir: ProcessedIR = {
        kind: "prisma",
        models: [
          {
            name: "User",
            fields: [
              {
                name: "email",
                type: "String",
                nullable: false,
                isArray: false,
                isId: false,
              },
            ],
          },
        ],
        enums: [],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("zod", { filename: "schemas.ts" }),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.filename).toBe("schemas.ts");
      expect(result.value.code).toContain(
        "export const UserSchema = z.object({",
      );
    });
  });

  describe("Rust generator", () => {
    it("generates Rust structs from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "SERIAL", nullable: false, isPrimary: true },
              { name: "name", type: "TEXT", nullable: true, isPrimary: false },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(makeNode("rust"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("rust");
      expect(result.value.code).toContain("pub struct Users");
      expect(result.value.code).toContain("pub id: i32");
      expect(result.value.code).toContain("pub name: Option<String>");
    });
  });

  describe("Go generator", () => {
    it("generates Go structs from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "SERIAL", nullable: false, isPrimary: true },
              {
                name: "user_name",
                type: "VARCHAR(100)",
                nullable: true,
                isPrimary: false,
              },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(makeNode("go"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("go");
      expect(result.value.code).toContain("type Users struct");
      expect(result.value.code).toContain('Id int `json:"id"`');
    });
  });

  describe("Python generator", () => {
    it("generates Python dataclasses from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "SERIAL", nullable: false, isPrimary: true },
              { name: "name", type: "TEXT", nullable: true, isPrimary: false },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("python"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("python");
      expect(result.value.code).toContain("@dataclass");
      expect(result.value.code).toContain("class Users:");
      expect(result.value.code).toContain("id: int");
    });
  });

  describe("React Hooks generator", () => {
    it("generates hooks from SQL", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "posts",
            columns: [
              { name: "id", type: "SERIAL", nullable: false, isPrimary: true },
            ],
          },
        ],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("react-hooks"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("typescript");
      expect(result.value.code).toContain("export function usePosts()");
      expect(result.value.code).toContain("useState<Posts[]>");
      expect(result.value.code).toContain('fetch("/api/posts")');
    });
  });

  describe("API Client generator", () => {
    it("generates typed client from OpenAPI", () => {
      const ir: ProcessedIR = {
        kind: "openapi",
        paths: [
          {
            path: "/pets",
            methods: [
              { method: "GET", operationId: "listPets" },
              { method: "POST", operationId: "createPet" },
            ],
          },
        ],
        schemas: [],
        warnings: [],
      };
      const result = runOutputStage(
        makeNode("api-client"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("typescript");
      expect(result.value.code).toContain("export async function listPets");
      expect(result.value.code).toContain("export async function createPet");
      expect(result.value.code).toContain("BASE_URL");
    });
  });

  describe("SQL generator", () => {
    it("generates SQL from Prisma", () => {
      const ir: ProcessedIR = {
        kind: "prisma",
        models: [
          {
            name: "User",
            fields: [
              {
                name: "id",
                type: "Int",
                nullable: false,
                isArray: false,
                isId: true,
              },
              {
                name: "email",
                type: "String",
                nullable: false,
                isArray: false,
                isId: false,
              },
            ],
          },
        ],
        enums: [],
        warnings: [],
      };
      const result = runOutputStage(makeNode("sql"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("sql");
      expect(result.value.code).toContain("CREATE TABLE User");
      expect(result.value.code).toContain("id INTEGER PRIMARY KEY");
      expect(result.value.code).toContain("email TEXT NOT NULL");
    });
  });

  describe("JSON generator", () => {
    it("passes through IR as JSON", () => {
      const ir: ProcessedIR = {
        kind: "json-schema",
        schema: {
          title: "Test",
          properties: [{ name: "id", type: "number", isArray: false }],
          required: ["id"],
        },
        optimized: false,
        warnings: [],
      };
      const result = runOutputStage(makeNode("json"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.format).toBe("json");
      expect(result.value.code).toContain('"title": "Test"');
    });
  });

  describe("Stats and metadata", () => {
    it("reports node count from graph", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [{ name: "t", columns: [] }],
        warnings: [],
      };
      const graph: CompilerGraph = {
        name: "test",
        nodes: [
          {
            id: createNodeId("n1"),
            kind: "input",
            operation: "sql-ddl",
            config: { label: "in" },
          } as unknown as CompilerNode,
          {
            id: createNodeId("n2"),
            kind: "output",
            operation: "typescript",
            config: { label: "out", filename: "out.ts" },
          } as unknown as CompilerNode,
        ],
        edges: [],
      };

      const result = runOutputStage(makeNode("typescript"), ir, graph, passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.stats.nodeCount).toBe(2);
    });

    it("includes passes from previous stages", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [{ name: "t", columns: [] }],
        warnings: [],
      };
      const allPasses = [
        "input:sql-ddl",
        "process:validate",
        "process:transform",
      ];

      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        allPasses,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.stats.passes).toEqual(allPasses);
    });

    it("counts output lines", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [
          {
            name: "t",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
        ],
        warnings: [],
      };

      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.stats.outputLines).toBeGreaterThan(0);
    });
  });

  describe("Edge cases", () => {
    it("handles SQL with no tables", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [],
        warnings: ["No tables found"],
      };

      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.code).toContain("Generated by Valoric");
    });

    it("handles empty columns", () => {
      const ir: ProcessedIR = {
        kind: "sql-ddl",
        tables: [{ name: "empty_table", columns: [] }],
        warnings: [],
      };

      const result = runOutputStage(
        makeNode("typescript"),
        ir,
        makeGraph(),
        passes,
      );

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.code).toContain("export interface EmptyTable");
    });

    it("generates fallback for unsupported format combination", () => {
      const ir: ProcessedIR = {
        kind: "typescript",
        interfaces: [],
        types: [],
        warnings: [],
      };

      const result = runOutputStage(makeNode("rust"), ir, makeGraph(), passes);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      // Rust generator doesn't handle typescript IR — should still produce output
      expect(result.value.format).toBe("rust");
    });
  });
});
