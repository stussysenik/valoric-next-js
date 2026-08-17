import { describe, it, expect } from "vitest";
import { runOutputStage } from "../stages/output";
import type { CompilerGraph } from "../types";

function makeGraph(name = "test"): CompilerGraph {
  return { name, nodes: [], edges: [] };
}

function makeNode(operation: string, config: Record<string, string> = {}) {
  return { id: "out", kind: "output" as const, operation, config };
}

function parsedInput(
  type: string,
  extra: Record<string, unknown> = {},
): string {
  return JSON.stringify({ type, ...extra });
}

describe("runOutputStage()", () => {
  const passes = ["input:sql-ddl"];

  describe("TypeScript generator", () => {
    it("generates interfaces from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT", "name VARCHAR(100)"] }],
      });
      const result = runOutputStage(
        makeNode("typescript"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("typescript");
      expect(result.code).toContain("export interface Users");
      expect(result.code).toContain("id?: number");
      expect(result.code).toContain("name?: string");
    });

    it("generates interfaces from Prisma", () => {
      const input = JSON.stringify({
        type: "prisma",
        models: [{ name: "Post", fields: ["id Int", "title String"] }],
        enums: [],
      });
      const result = runOutputStage(
        makeNode("typescript"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export interface Post");
      expect(result.code).toContain("id: number");
    });

    it("generates enums+interfaces from GraphQL", () => {
      const input = JSON.stringify({
        type: "graphql",
        types: [
          { name: "Status", kind: "enum", fields: ["ACTIVE", "INACTIVE"] },
          { name: "User", kind: "object", fields: ["id: ID!"] },
        ],
      });
      const result = runOutputStage(
        makeNode("typescript"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export enum Status");
      expect(result.code).toContain("export interface User");
    });

    it("generates interface from JSON Schema", () => {
      const input = JSON.stringify({
        type: "json-schema",
        schema: {
          title: "User",
          properties: { name: { type: "string" } },
          required: ["name"],
        },
      });
      const result = runOutputStage(
        makeNode("typescript"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export interface User");
      expect(result.code).toContain("name: string");
    });

    it("generates APIResponses from OpenAPI", () => {
      const input = JSON.stringify({
        type: "openapi",
        paths: { "/users": { get: {} } },
      });
      const result = runOutputStage(
        makeNode("typescript"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export interface APIResponses");
      expect(result.code).toContain("GET /users");
    });
  });

  describe("Zod generator", () => {
    it("generates z.object from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("zod"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("z.object");
      expect(result.code).toContain("z.number().int()");
    });

    it("generates z.object from Prisma", () => {
      const input = JSON.stringify({
        type: "prisma",
        models: [{ name: "Post", fields: ["title String"] }],
      });
      const result = runOutputStage(
        makeNode("zod"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("z.object");
      expect(result.code).toContain("z.string()");
    });

    it("falls back to z.unknown() for unknown input", () => {
      const result = runOutputStage(
        makeNode("zod"),
        JSON.stringify({ type: "unknown" }),
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("z.unknown()");
    });
  });

  describe("SQL generator", () => {
    it("generates CREATE TABLE from Prisma", () => {
      const input = JSON.stringify({
        type: "prisma",
        models: [{ name: "User", fields: ["id Int @id", "name String"] }],
      });
      const result = runOutputStage(
        makeNode("sql"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("sql");
      expect(result.code).toContain("CREATE TABLE User");
      expect(result.code).toContain("PRIMARY KEY");
    });

    it("generates CREATE TABLE from JSON Schema", () => {
      const input = JSON.stringify({
        type: "json-schema",
        schema: { title: "Product", properties: { name: { type: "string" } } },
      });
      const result = runOutputStage(
        makeNode("sql"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("CREATE TABLE");
    });
  });

  describe("React Hooks generator", () => {
    it("generates useXxx() hook pattern from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("react-hooks"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export function useUsers()");
      expect(result.code).toContain("useState");
      expect(result.code).toContain("useCallback");
    });
  });

  describe("API Client generator", () => {
    it("generates typed functions per endpoint from OpenAPI", () => {
      const input = JSON.stringify({
        type: "openapi",
        paths: { "/users": { get: { operationId: "listUsers" } } },
      });
      const result = runOutputStage(
        makeNode("api-client"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.code).toContain("export async function listUsers");
      expect(result.code).toContain('method: "GET"');
    });
  });

  describe("Rust generator", () => {
    it("generates pub struct with derives from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT", "name VARCHAR(100)"] }],
      });
      const result = runOutputStage(
        makeNode("rust"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("rust");
      expect(result.code).toContain(
        "#[derive(Debug, Clone, Serialize, Deserialize)]",
      );
      expect(result.code).toContain("pub struct Users");
      expect(result.code).toContain("pub id: Option<i32>");
    });
  });

  describe("Go generator", () => {
    it("generates type Xxx struct with json tags from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("go"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("go");
      expect(result.code).toContain("type Users struct");
      expect(result.code).toContain('json:"id"');
    });
  });

  describe("Python generator", () => {
    it("generates @dataclass class Xxx from SQL", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "users", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("python"),
        input,
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("python");
      expect(result.code).toContain("@dataclass");
      expect(result.code).toContain("class Users");
      expect(result.code).toContain("Optional[int]");
    });
  });

  describe("JSON generator", () => {
    it("round-trips parsed data", () => {
      const data = { type: "sql-ddl", tables: [{ name: "t" }] };
      const result = runOutputStage(
        makeNode("json"),
        JSON.stringify(data),
        "",
        makeGraph(),
        passes,
      );

      expect(result.format).toBe("json");
      expect(JSON.parse(result.code)).toEqual(data);
    });
  });

  it("returns .txt extension with input for unknown format", () => {
    const result = runOutputStage(
      makeNode("unknown-fmt"),
      "raw code",
      "raw",
      makeGraph(),
      passes,
    );

    expect(result.format).toBe("text");
    expect(result.code).toBe("raw code");
    expect(result.filename).toBe("output.txt");
  });

  it("uses config.filename when provided", () => {
    const result = runOutputStage(
      makeNode("typescript", { filename: "custom.ts" }),
      parsedInput("sql-ddl", { tables: [{ name: "t", columns: [] }] }),
      "",
      makeGraph(),
      passes,
    );

    expect(result.filename).toBe("custom.ts");
  });

  it("includes passes in stats", () => {
    const result = runOutputStage(
      makeNode("typescript"),
      parsedInput("sql-ddl", { tables: [{ name: "t", columns: [] }] }),
      "",
      makeGraph(),
      ["input:sql-ddl", "process:validate"],
    );

    expect(result.stats.passes).toEqual(["input:sql-ddl", "process:validate"]);
  });
});
