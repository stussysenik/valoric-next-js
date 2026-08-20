import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { compile } from "../engine";
import { runInputStage as _runInputStage } from "../stages/input";
import { runProcessStage as _runProcessStage } from "../stages/process";
import type { CompilerNode, CompilerGraph, ParsedInput } from "../types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runInputStage = (node: CompilerNode, rawInput: string) =>
  runEffect(_runInputStage(node, rawInput));
const runProcessStage = (node: CompilerNode, ir: ParsedInput) =>
  runEffect(_runProcessStage(node, ir));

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
    config: { label: "test", ...config },
  } as unknown as CompilerNode;
}

describe("Property-Based Tests", () => {
  describe("splitColumns parenthesis invariant", () => {
    it("preserves balanced parentheses in individual columns", () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[a-z_]+$/),
          fc.stringMatching(
            /^(INT|VARCHAR\(\d+\)|DECIMAL\(\d+,\d+\)|TEXT|BOOLEAN)$/,
          ),
          (colName, colType) => {
            const raw = `CREATE TABLE t (${colName} ${colType})`;
            const result = runInputStage(makeInputNode("sql-ddl"), raw);

            if (result.ok && result.value.kind === "sql-ddl") {
              const table = result.value.tables[0];
              if (table && table.columns.length > 0) {
                const col = table.columns[0];
                // The type should be preserved (including parens for DECIMAL, VARCHAR, etc.)
                expect(col.type).toBe(colType);
                // Parentheses are balanced in the type string
                const openParens = (col.type.match(/\(/g) ?? []).length;
                const closeParens = (col.type.match(/\)/g) ?? []).length;
                expect(openParens).toBe(closeParens);
              }
            }
          },
        ),
      );
    });

    it("does not split DECIMAL(10,2) at the comma inside parens", () => {
      const raw = "CREATE TABLE t (id INT, price DECIMAL(10,2));";
      const result = runInputStage(makeInputNode("sql-ddl"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("sql-ddl");
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables[0].columns).toHaveLength(2);
        expect(result.value.tables[0].columns[1].name).toBe("price");
        expect(result.value.tables[0].columns[1].type).toBe("DECIMAL(10,2)");
      }
    });
  });

  describe("parseSQLDDL totality", () => {
    it("never throws — any string produces a valid result", () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          const result = runInputStage(makeInputNode("sql-ddl"), input);
          // Should always return a Result (ok: true or ok: false), never throw
          expect(result).toHaveProperty("ok");
        }),
      );
    });
  });

  describe("toConvention idempotency", () => {
    it("applying the same convention twice equals applying once", () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[a-zA-Z][a-zA-Z0-9_]{0,20}$/),
          fc.constantFrom(
            "pascalCase" as const,
            "camelCase" as const,
            "snake_case" as const,
          ),
          (name, convention) => {
            const ir: ParsedInput = {
              kind: "sql-ddl",
              tables: [
                {
                  name,
                  columns: [
                    {
                      name: "id",
                      type: "INT",
                      nullable: false,
                      isPrimary: true,
                    },
                  ],
                },
              ],
            };

            const once = runProcessStage(
              makeProcessNode("transform", { convention }),
              ir,
            );
            expect(once.ok).toBe(true);
            if (!once.ok) return;

            const twice = runProcessStage(
              makeProcessNode("transform", { convention }),
              once.value,
            );
            expect(twice.ok).toBe(true);
            if (!twice.ok) return;

            if (
              once.value.kind === "sql-ddl" &&
              twice.value.kind === "sql-ddl"
            ) {
              expect(twice.value.tables[0].nameCased).toBe(
                once.value.tables[0].nameCased,
              );
            }
          },
        ),
      );
    });
  });

  describe("compile() determinism", () => {
    it("same input always produces same output (determinism)", () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^CREATE TABLE \w+ \(id.*\);$/),
          (sql) => {
            const graph: CompilerGraph = {
              name: "det-test",
              nodes: [
                {
                  id: createNodeId("in"),
                  kind: "input",
                  operation: "sql-ddl",
                  config: { label: "in" },
                } as unknown as CompilerNode,
                {
                  id: createNodeId("out"),
                  kind: "output",
                  operation: "typescript",
                  config: { label: "out", filename: "types.ts" },
                } as unknown as CompilerNode,
              ],
              edges: [
                { source: createNodeId("in"), target: createNodeId("out") },
              ],
            };

            const result1 = compile(graph, sql);
            const result2 = compile(graph, sql);

            expect(result1).toEqual(result2);
          },
        ),
      );
    });
  });
});
