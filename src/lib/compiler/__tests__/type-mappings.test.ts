import { describe, it, expect } from "vitest";
import { runOutputStage as _runOutputStage } from "../stages/output";
import { runInputStage as _runInputStage } from "../stages/input";
import { runProcessStage as _runProcessStage } from "../stages/process";
import type {
  CompilerGraph,
  CompilerNode,
  ProcessedIR,
  ParsedInput,
} from "../types";
import type { DomainError } from "../../../domain/types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runOutputStage = (
  node: CompilerNode,
  ir: ProcessedIR,
  graph: CompilerGraph,
  passes: readonly string[],
) => runEffect(_runOutputStage(node, ir, graph, passes));
const runInputStage = (node: CompilerNode, rawInput: string) =>
  runEffect(_runInputStage(node, rawInput));
const runProcessStage = (node: CompilerNode, ir: ParsedInput) =>
  runEffect(_runProcessStage(node, ir));

function makeGraph(): CompilerGraph {
  return { name: "test", nodes: [], edges: [] };
}

function makeOutputNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return {
    id: createNodeId("out"),
    kind: "output",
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

function compileIR(
  input: string,
  inputOp: string,
  processOp?: string,
  processConfig?: Record<string, string>,
): { ok: true; value: ProcessedIR } | { ok: false; error: DomainError } {
  const inputResult = runInputStage(makeInputNode(inputOp), input);
  if (!inputResult.ok) return inputResult as { ok: false; error: DomainError };
  const ir = inputResult.value;
  // Always run a validate step to produce ProcessedIR (adds warnings field)
  const validateResult = runProcessStage(makeProcessNode("validate"), ir);
  if (!validateResult.ok)
    return validateResult as { ok: false; error: DomainError };
  let processed = validateResult.value;
  if (processOp) {
    const processResult = runProcessStage(
      makeProcessNode(processOp, processConfig ?? {}),
      processed,
    );
    if (!processResult.ok)
      return processResult as { ok: false; error: DomainError };
    processed = processResult.value;
  }
  return { ok: true, value: processed };
}

describe("Type Mapping Helpers (tested via generator output)", () => {
  describe("sqlToTS", () => {
    const sqlTypes = [
      { input: "INT", expected: "number" },
      { input: "VARCHAR(100)", expected: "string" },
      { input: "BOOLEAN", expected: "boolean" },
      { input: "TIMESTAMP", expected: "Date" },
      { input: "JSONB", expected: "Record<string, unknown>" },
    ];

    for (const { input, expected } of sqlTypes) {
      it(`maps ${input} → ${expected}`, () => {
        const sqlInput = `CREATE TABLE t (col ${input});`;
        const irResult = compileIR(sqlInput, "sql-ddl");
        expect(irResult.ok).toBe(true);
        if (!irResult.ok) return;

        const result = runOutputStage(
          makeOutputNode("typescript"),
          irResult.value,
          makeGraph(),
          [],
        );
        expect(result.ok).toBe(true);
        if (result.ok) {
          expect(result.value.code).toContain(`col?: ${expected}`);
        }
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
        const sqlInput = `CREATE TABLE t (col ${input});`;
        const irResult = compileIR(sqlInput, "sql-ddl");
        expect(irResult.ok).toBe(true);
        if (!irResult.ok) return;

        const result = runOutputStage(
          makeOutputNode("zod"),
          irResult.value,
          makeGraph(),
          [],
        );
        expect(result.ok).toBe(true);
        if (result.ok) {
          expect(result.value.code).toContain(expected);
        }
      });
    }
  });

  describe("toPascalCase (via transform pass + generator)", () => {
    it("converts user_accounts → UserAccounts", () => {
      const sqlInput = `CREATE TABLE user_accounts (id INT);`;
      const irResult = compileIR(sqlInput, "sql-ddl", "transform", {
        convention: "pascalCase",
      });
      expect(irResult.ok).toBe(true);
      if (!irResult.ok) return;

      const result = runOutputStage(
        makeOutputNode("typescript"),
        irResult.value,
        makeGraph(),
        [],
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.code).toContain("UserAccounts");
      }
    });

    it("converts myTable → MyTable", () => {
      const sqlInput = `CREATE TABLE myTable (id INT);`;
      const irResult = compileIR(sqlInput, "sql-ddl", "transform", {
        convention: "pascalCase",
      });
      expect(irResult.ok).toBe(true);
      if (!irResult.ok) return;

      const result = runOutputStage(
        makeOutputNode("typescript"),
        irResult.value,
        makeGraph(),
        [],
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.code).toContain("MyTable");
      }
    });
  });

  describe("toSnakeCase (via Rust/Go generators)", () => {
    it("converts MyTable → my_table in Rust", () => {
      const sqlInput = `CREATE TABLE MyTable (UserName VARCHAR(100));`;
      const irResult = compileIR(sqlInput, "sql-ddl");
      expect(irResult.ok).toBe(true);
      if (!irResult.ok) return;

      const result = runOutputStage(
        makeOutputNode("rust"),
        irResult.value,
        makeGraph(),
        [],
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.code).toContain("user_name");
      }
    });

    it("converts userAccount → user_account in Go", () => {
      const sqlInput = `CREATE TABLE UserName (userAccount VARCHAR(100));`;
      const irResult = compileIR(sqlInput, "sql-ddl");
      expect(irResult.ok).toBe(true);
      if (!irResult.ok) return;

      const result = runOutputStage(
        makeOutputNode("go"),
        irResult.value,
        makeGraph(),
        [],
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.code).toContain('json:"user_account"');
      }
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
        const gqlInput = `type T { field: ${input}! }`;
        const irResult = compileIR(gqlInput, "graphql");
        expect(irResult.ok).toBe(true);
        if (!irResult.ok) return;

        const result = runOutputStage(
          makeOutputNode("typescript"),
          irResult.value,
          makeGraph(),
          [],
        );
        expect(result.ok).toBe(true);
        if (result.ok) {
          expect(result.value.code).toContain(`field: ${expected}`);
        }
      });
    }
  });
});
