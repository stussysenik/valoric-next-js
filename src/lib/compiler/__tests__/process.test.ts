import { describe, it, expect } from "vitest";
import { runProcessStage as _runProcessStage } from "../stages/process";
import { runInputStage as _runInputStage } from "../stages/input";
import type { CompilerNode, ParsedInput } from "../types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runProcessStage = (node: CompilerNode, ir: ParsedInput) =>
  runEffect(_runProcessStage(node, ir));
const runInputStage = (node: CompilerNode, rawInput: string) =>
  runEffect(_runInputStage(node, rawInput));

function makeProcessNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return {
    id: createNodeId("proc"),
    kind: "process",
    operation,
    config,
  } as unknown as CompilerNode;
}

function makeInputNode(operation: string): CompilerNode {
  return {
    id: createNodeId("in"),
    kind: "input",
    operation,
    config: { label: "test" },
  } as unknown as CompilerNode;
}

describe("runProcessStage()", () => {
  describe("validatePass", () => {
    it("warns on SQL tables with no columns", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [{ name: "empty", columns: [] }],
      };
      const result = runProcessStage(makeProcessNode("validate"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("sql-ddl");
      if (result.value.kind === "sql-ddl") {
        expect(result.value.warnings).toContain('Table "empty" has no columns');
      }
    });

    it("warns on missing primary key", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [
          {
            name: "no_pk",
            columns: [
              {
                name: "name",
                type: "VARCHAR(100)",
                nullable: true,
                isPrimary: false,
              },
            ],
          },
        ],
      };
      const result = runProcessStage(makeProcessNode("validate"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.warnings).toContain(
          'Table "no_pk" has no primary key',
        );
      }
    });

    it("warns on GraphQL types with no fields", () => {
      const ir: ParsedInput = {
        kind: "graphql",
        types: [{ name: "Empty", kind: "object", fields: [] }],
      };
      const result = runProcessStage(makeProcessNode("validate"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "graphql") {
        expect(result.value.warnings).toContain('Type "Empty" has no fields');
      }
    });

    it("produces no warnings for valid SQL", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
        ],
      };
      const result = runProcessStage(makeProcessNode("validate"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.warnings).toHaveLength(0);
      }
    });
  });

  describe("transformPass", () => {
    it("applies pascalCase convention to SQL tables", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [{ name: "user_accounts", columns: [] }],
      };
      const result = runProcessStage(
        makeProcessNode("transform", { convention: "pascalCase" }),
        ir,
      );
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables[0].nameCased).toBe("UserAccounts");
      }
    });

    it("applies camelCase convention to Prisma models", () => {
      const ir: ParsedInput = {
        kind: "prisma",
        models: [{ name: "user_accounts", fields: [] }],
        enums: [],
      };
      const result = runProcessStage(
        makeProcessNode("transform", { convention: "camelCase" }),
        ir,
      );
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "prisma") {
        expect(result.value.models[0].nameCased).toBe("userAccounts");
      }
    });

    it("applies snake_case convention", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [{ name: "UserAccounts", columns: [] }],
      };
      const result = runProcessStage(
        makeProcessNode("transform", { convention: "snake_case" }),
        ir,
      );
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables[0].nameCased).toBe("user_accounts");
      }
    });
  });

  describe("optimizePass", () => {
    it("marks JSON schema as optimized", () => {
      const ir: ParsedInput = {
        kind: "json-schema",
        schema: {
          title: "Test",
          properties: [{ name: "id", type: "number", isArray: false }],
          required: ["id"],
        },
      };
      const result = runProcessStage(makeProcessNode("optimize"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "json-schema") {
        expect(result.value.optimized).toBe(true);
      }
    });
  });

  describe("dedupePass", () => {
    it("removes duplicate SQL tables", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
        ],
      };
      const result = runProcessStage(makeProcessNode("dedupe"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables).toHaveLength(1);
      }
    });

    it("keeps unique SQL tables", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [
          {
            name: "users",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
          {
            name: "posts",
            columns: [
              { name: "id", type: "INT", nullable: false, isPrimary: true },
            ],
          },
        ],
      };
      const result = runProcessStage(makeProcessNode("dedupe"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables).toHaveLength(2);
      }
    });
  });

  describe("validate-component", () => {
    it("passes for valid prop references", () => {
      const ir: ParsedInput = {
        kind: "component-spec",
        name: "Card",
        props: [{ name: "title", type: "string", required: true }],
        variant: "default",
        elements: [{ type: "h3", content: "{{title}}" }],
      };
      const result = runProcessStage(makeProcessNode("validate-component"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "component-spec") {
        expect(result.value.warnings).toHaveLength(0);
      }
    });

    it("warns on unknown prop reference", () => {
      const ir: ParsedInput = {
        kind: "component-spec",
        name: "Card",
        props: [{ name: "title", type: "string", required: true }],
        variant: "default",
        elements: [{ type: "h3", content: "{{unknownProp}}" }],
      };
      const result = runProcessStage(makeProcessNode("validate-component"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "component-spec") {
        expect(result.value.warnings.length).toBeGreaterThan(0);
        expect(result.value.warnings[0]).toContain("unknown prop");
      }
    });

    it("warns when loop items prop is not an array", () => {
      const ir: ParsedInput = {
        kind: "component-spec",
        name: "List",
        props: [{ name: "title", type: "string", required: true }],
        variant: "default",
        elements: [{ type: "ul", items: "{{title}}" }],
      };
      const result = runProcessStage(makeProcessNode("validate-component"), ir);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "component-spec") {
        expect(
          result.value.warnings.some((w: string) => w.includes("array")),
        ).toBe(true);
      }
    });

    it("returns error for non-component IR", () => {
      const ir: ParsedInput = {
        kind: "sql-ddl",
        tables: [],
      };
      const result = runProcessStage(makeProcessNode("validate-component"), ir);
      expect(result.ok).toBe(false);
    });
  });

  describe("Integration with input stage", () => {
    it("validates SQL parsed from raw input", () => {
      const raw = `CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL
      );`;
      const inputResult = runInputStage(makeInputNode("sql-ddl"), raw);
      expect(inputResult.ok).toBe(true);
      if (!inputResult.ok) return;

      const processResult = runProcessStage(
        makeProcessNode("validate"),
        inputResult.value,
      );
      expect(processResult.ok).toBe(true);
      if (!processResult.ok) return;
      if (processResult.value.kind === "sql-ddl") {
        expect(processResult.value.warnings).toHaveLength(0);
      }
    });

    it("transforms Prisma parsed from raw input", () => {
      const raw = `model User {
        id    Int    @id @default(autoincrement())
        email String @unique
      }`;
      const inputResult = runInputStage(makeInputNode("prisma"), raw);
      expect(inputResult.ok).toBe(true);
      if (!inputResult.ok) return;

      const processResult = runProcessStage(
        makeProcessNode("transform", { convention: "pascalCase" }),
        inputResult.value,
      );
      expect(processResult.ok).toBe(true);
      if (!processResult.ok) return;
      if (processResult.value.kind === "prisma") {
        expect(processResult.value.models[0].nameCased).toBe("User");
      }
    });
  });
});
