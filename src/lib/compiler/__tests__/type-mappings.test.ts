import { describe, it, expect } from "vitest";
import { runOutputStage } from "../stages/output";
import type { CompilerGraph } from "../types";

function makeGraph(): CompilerGraph {
  return { name: "test", nodes: [], edges: [] };
}

function makeNode(operation: string, config: Record<string, string> = {}) {
  return { id: "out", kind: "output" as const, operation, config };
}

describe("Type Mapping Helpers (tested via generator output)", () => {
  const passes: string[] = [];

  describe("sqlToTS", () => {
    const sqlTypes = [
      { input: "INT", expected: "number" },
      { input: "VARCHAR(100)", expected: "string" },
      { input: "BOOLEAN", expected: "boolean" },
      { input: "TIMESTAMP", expected: "Date" },
      { input: "JSONB", expected: "Record<string, unknown>" },
      { input: "UNKNOWN_TYPE", expected: "unknown" },
    ];

    for (const { input, expected } of sqlTypes) {
      it(`maps ${input} → ${expected}`, () => {
        const sqlInput = JSON.stringify({
          type: "sql-ddl",
          tables: [{ name: "t", columns: [`col ${input}`] }],
        });
        const result = runOutputStage(
          makeNode("typescript"),
          sqlInput,
          "",
          makeGraph(),
          passes,
        );
        expect(result.code).toContain(`col?: ${expected}`);
      });
    }
  });

  describe("sqlToZod", () => {
    const sqlTypes = [
      { input: "INT", expected: "z.number().int()" },
      { input: "VARCHAR(100)", expected: "z.string()" },
      { input: "BOOLEAN", expected: "z.boolean()" },
      { input: "TIMESTAMP", expected: "z.string().datetime()" },
    ];

    for (const { input, expected } of sqlTypes) {
      it(`maps ${input} → ${expected}`, () => {
        const sqlInput = JSON.stringify({
          type: "sql-ddl",
          tables: [{ name: "t", columns: [`col ${input}`] }],
        });
        const result = runOutputStage(
          makeNode("zod"),
          sqlInput,
          "",
          makeGraph(),
          passes,
        );
        expect(result.code).toContain(expected);
      });
    }
  });

  describe("toPascalCase (via transform pass + generator)", () => {
    it("converts user_accounts → UserAccounts", () => {
      const sqlInput = JSON.stringify({
        type: "sql-ddl",
        tables: [{ name: "user_accounts", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("typescript"),
        sqlInput,
        "",
        makeGraph(),
        passes,
      );
      expect(result.code).toContain("UserAccounts");
    });

    it("converts myTable → MyTable", () => {
      const sqlInput = JSON.stringify({
        type: "sql-ddl",
        tables: [{ name: "myTable", columns: ["id INT"] }],
      });
      const result = runOutputStage(
        makeNode("typescript"),
        sqlInput,
        "",
        makeGraph(),
        passes,
      );
      expect(result.code).toContain("MyTable");
    });
  });

  describe("toSnakeCase (via Rust/Go generators)", () => {
    it("converts MyTable → my_table in Rust", () => {
      const sqlInput = JSON.stringify({
        type: "sql-ddl",
        tables: [{ name: "MyTable", columns: ["UserName VARCHAR(100)"] }],
      });
      const result = runOutputStage(
        makeNode("rust"),
        sqlInput,
        "",
        makeGraph(),
        passes,
      );
      expect(result.code).toContain("user_name");
    });

    it("converts userAccount → user_account in Go", () => {
      const sqlInput = JSON.stringify({
        type: "sql-ddl",
        tables: [{ name: "User", columns: ["userAccount VARCHAR(100)"] }],
      });
      const result = runOutputStage(
        makeNode("go"),
        sqlInput,
        "",
        makeGraph(),
        passes,
      );
      expect(result.code).toContain('json:"user_account"');
    });
  });

  describe("graphqlToTS (via TypeScript generator)", () => {
    const gqlTypes = [
      { input: "Int", expected: "number" },
      { input: "String", expected: "string" },
      { input: "ID", expected: "string" },
      { input: "Boolean", expected: "boolean" },
    ];

    for (const { input, expected } of gqlTypes) {
      it(`maps ${input} → ${expected}`, () => {
        const gqlInput = JSON.stringify({
          type: "graphql",
          types: [{ name: "T", kind: "object", fields: [`field: ${input}!`] }],
        });
        const result = runOutputStage(
          makeNode("typescript"),
          gqlInput,
          "",
          makeGraph(),
          passes,
        );
        expect(result.code).toContain(`field: ${expected}`);
      });
    }
  });
});
