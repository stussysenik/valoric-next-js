import { describe, it, expect } from "vitest";
import { runProcessStage } from "../stages/process";
import type { CompilerNode } from "../types";

function makeNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return { id: "test", kind: "process", operation, config };
}

function parsedInput(
  type: string,
  extra: Record<string, unknown> = {},
): string {
  return JSON.stringify({ type, ...extra });
}

describe("runProcessStage()", () => {
  describe("validatePass", () => {
    it("warns on SQL tables with no columns", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "empty", columns: [] }],
      });
      const result = runProcessStage(makeNode("validate"), input);
      const parsed = JSON.parse(result);

      expect(parsed.warnings).toContain('Table "empty" has no columns');
      expect(parsed.validated).toBe(true);
    });

    it("warns on missing primary key", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "no_pk", columns: ["name VARCHAR(100)"] }],
      });
      const result = runProcessStage(makeNode("validate"), input);
      const parsed = JSON.parse(result);

      expect(parsed.warnings).toContain('Table "no_pk" has no primary key');
    });

    it("warns on GraphQL types with no fields", () => {
      const input = parsedInput("graphql", {
        types: [{ name: "Empty", kind: "object", fields: [] }],
      });
      const result = runProcessStage(makeNode("validate"), input);
      const parsed = JSON.parse(result);

      expect(parsed.warnings).toContain('Type "Empty" has no fields');
    });

    it("passes validation for valid SQL table", () => {
      const input = parsedInput("sql-ddl", {
        tables: [
          {
            name: "good",
            columns: ["id INT PRIMARY KEY", "name VARCHAR(100)"],
          },
        ],
      });
      const result = runProcessStage(makeNode("validate"), input);
      const parsed = JSON.parse(result);

      expect(parsed.warnings).toHaveLength(0);
      expect(parsed.validated).toBe(true);
    });
  });

  describe("optimizePass", () => {
    it("deduplicates identical JSON Schema definitions", () => {
      const input = JSON.stringify({
        type: "json-schema",
        schema: {
          definitions: {
            A: { type: "string" },
            B: { type: "string" },
            C: { type: "number" },
          },
        },
      });
      const result = runProcessStage(makeNode("optimize"), input);
      const parsed = JSON.parse(result);

      expect(Object.keys(parsed.schema.definitions)).toHaveLength(2);
      expect(parsed.optimized).toBe(true);
    });
  });

  describe("transformPass", () => {
    it("applies pascalCase naming to SQL tables", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "user_accounts", columns: ["id INT"] }],
      });
      const result = runProcessStage(
        makeNode("transform", { convention: "pascalCase" }),
        input,
      );
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].nameCased).toBe("UserAccounts");
      expect(parsed.transformConvention).toBe("pascalCase");
    });

    it("applies camelCase naming to Prisma models", () => {
      const input = JSON.stringify({
        type: "prisma",
        models: [{ name: "user_profile", fields: ["id Int"] }],
      });
      const result = runProcessStage(
        makeNode("transform", { convention: "camelCase" }),
        input,
      );
      const parsed = JSON.parse(result);

      expect(parsed.models[0].nameCased).toBe("userProfile");
    });

    it("applies snake_case naming", () => {
      const input = parsedInput("sql-ddl", {
        tables: [{ name: "MyTable", columns: ["id INT"] }],
      });
      const result = runProcessStage(
        makeNode("transform", { convention: "snake_case" }),
        input,
      );
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].nameCased).toBe("my_table");
    });
  });

  describe("dedupePass", () => {
    it("sets deduped flag on valid JSON", () => {
      const result = runProcessStage(
        makeNode("dedupe"),
        parsedInput("sql-ddl"),
      );
      const parsed = JSON.parse(result);

      expect(parsed.deduped).toBe(true);
    });

    it("passes through on invalid JSON", () => {
      const input = "not valid json";
      const result = runProcessStage(makeNode("dedupe"), input);
      expect(result).toBe(input);
    });
  });

  describe("flattenPass", () => {
    it("sets flattened flag on valid JSON", () => {
      const result = runProcessStage(
        makeNode("flatten"),
        parsedInput("graphql"),
      );
      const parsed = JSON.parse(result);

      expect(parsed.flattened).toBe(true);
    });

    it("passes through on invalid JSON", () => {
      const input = "{ broken";
      const result = runProcessStage(makeNode("flatten"), input);
      expect(result).toBe(input);
    });
  });

  it("returns input unchanged for unknown operation", () => {
    const input = parsedInput("sql-ddl");
    const result = runProcessStage(makeNode("unknown-op"), input);
    expect(result).toBe(input);
  });
});
