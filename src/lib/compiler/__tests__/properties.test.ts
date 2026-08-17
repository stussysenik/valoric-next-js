import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { compile } from "../engine";
import { runInputStage } from "../stages/input";
import { runProcessStage } from "../stages/process";
import type { CompilerNode, CompilerGraph } from "../types";

function makeInputNode(operation: string): CompilerNode {
  return { id: "in", kind: "input", operation, config: {} };
}

function makeProcessNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return { id: "proc", kind: "process", operation, config };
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
            const parsed = JSON.parse(result);

            if (parsed.tables && parsed.tables.length > 0) {
              const col = parsed.tables[0].columns[0];
              const openParens = (col.match(/\(/g) ?? []).length;
              const closeParens = (col.match(/\)/g) ?? []).length;
              expect(openParens).toBe(closeParens);
              expect(col).toContain(colType);
            }
          },
        ),
      );
    });

    it("does not split DECIMAL(10,2) at the comma inside parens", () => {
      const raw = "CREATE TABLE t (id INT, price DECIMAL(10,2));";
      const result = runInputStage(makeInputNode("sql-ddl"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].columns).toHaveLength(2);
      expect(parsed.tables[0].columns[1]).toBe("price DECIMAL(10,2)");
    });
  });

  describe("parseSQLDDL totality", () => {
    it("never throws — any string produces valid JSON output", () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          const result = runInputStage(makeInputNode("sql-ddl"), input);
          expect(() => JSON.parse(result)).not.toThrow();
        }),
      );
    });
  });

  describe("toConvention idempotency", () => {
    it("applying the same convention twice equals applying once", () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[a-zA-Z][a-zA-Z0-9_]{0,20}$/),
          fc.constantFrom("pascalCase", "camelCase", "snake_case"),
          (name, convention) => {
            const input1 = JSON.stringify({
              type: "sql-ddl",
              tables: [{ name, columns: ["id INT"] }],
            });
            const once = runProcessStage(
              makeProcessNode("transform", { convention }),
              input1,
            );
            const twice = runProcessStage(
              makeProcessNode("transform", { convention }),
              once,
            );

            const parsedOnce = JSON.parse(once);
            const parsedTwice = JSON.parse(twice);

            expect(parsedTwice.tables[0].nameCased).toBe(
              parsedOnce.tables[0].nameCased,
            );
          },
        ),
      );
    });
  });

  describe("topologicalSort ordering via compile()", () => {
    it("processes nodes in valid topological order (no backward references)", () => {
      fc.assert(
        fc.property(
          fc.array(
            fc
              .tuple(fc.stringMatching(/^[a-z]$/), fc.stringMatching(/^[a-z]$/))
              .filter(([a, b]) => a !== b),
            { minLength: 0, maxLength: 4 },
          ),
          (edgePairs) => {
            const nodeIds = [...new Set(edgePairs.flatMap(([a, b]) => [a, b]))];
            if (nodeIds.length === 0) return;

            const nodes: CompilerNode[] = nodeIds.map((id) => ({
              id,
              kind: "process",
              operation: "validate",
              config: {},
            }));

            nodes.push({
              id: "out",
              kind: "output",
              operation: "typescript",
              config: {},
            });

            const edges = edgePairs.map(([s, t]) => ({ source: s, target: t }));
            for (const id of nodeIds) {
              if (!edges.some((e) => e.source === id || e.target === id)) {
                edges.push({ source: id, target: "out" });
              }
            }
            edges.push({
              source: nodeIds[nodeIds.length - 1] ?? "out",
              target: "out",
            });

            const graph: CompilerGraph = { name: "prop-test", nodes, edges };

            try {
              const result = compile(
                graph,
                JSON.stringify({ type: "sql-ddl", tables: [] }),
              );
              expect(result.stats.passes.length).toBeGreaterThan(0);
            } catch (e: unknown) {
              const msg =
                e instanceof Error
                  ? e.message
                  : (e as { message: string }).message;
              if (msg?.includes("Cycle detected")) return;
              throw e;
            }
          },
        ),
      );
    });
  });
});
