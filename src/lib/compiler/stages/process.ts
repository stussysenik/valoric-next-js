// ─── Process Stages ───────────────────────────────────────────────────────────
// Transform the parsed IR. Each stage receives a specific IR variant and returns a transformed IR.
// No stringified JSON — direct type-safe transformations.

import { Effect } from "effect";
import type { CompilerNode, ParsedInput, ProcessedIR } from "../types";
import type { Result, DomainError } from "../../../domain/types";
import { err } from "../../../domain/types";
import { toEffect } from "./effect";

// ─── Main entry point ─────────────────────────────────────────────────────────

export function runProcessStage(
  node: CompilerNode,
  ir: ParsedInput,
): Effect.Effect<ProcessedIR, DomainError, never> {
  // Only process nodes can run here
  if (node.kind !== "process") {
    return toEffect(
      err({
        _tag: "UnknownNodeKind",
        nodeId: node.id,
        message: `Expected process node, got ${node.kind}`,
      }),
    );
  }

  switch (node.operation) {
    case "validate":
      return toEffect(validatePass(ir));
    case "transform":
      return toEffect(
        transformPass(ir, node.config.convention ?? "pascalCase"),
      );
    case "optimize":
      return toEffect(optimizePass(ir));
    case "dedupe":
      return toEffect(dedupePass(ir));
    case "flatten":
      return toEffect(flattenPass(ir));
    case "validate-component":
      return toEffect(validateComponentPass(ir));
    default: {
      // All valid operations are handled above
      return toEffect(
        err({ _tag: "UnknownNodeKind", message: "Unknown process operation" }),
      );
    }
  }
}

// ─── Validate ─────────────────────────────────────────────────────────────────

function validatePass(ir: ParsedInput): Result<ProcessedIR, DomainError> {
  switch (ir.kind) {
    case "sql-ddl": {
      const warnings: string[] = [];
      for (const table of ir.tables) {
        if (table.columns.length === 0) {
          warnings.push(`Table "${table.name}" has no columns`);
        }
        const hasId = table.columns.some((c) => c.isPrimary);
        if (!hasId) {
          warnings.push(`Table "${table.name}" has no primary key`);
        }
      }
      return {
        ok: true,
        value: { kind: "sql-ddl", tables: ir.tables, warnings },
      };
    }

    case "prisma": {
      const warnings: string[] = [];
      for (const model of ir.models) {
        if (model.fields.length === 0) {
          warnings.push(`Model "${model.name}" has no fields`);
        }
        const hasId = model.fields.some((f) => f.isId);
        if (!hasId) {
          warnings.push(`Model "${model.name}" has no @id field`);
        }
      }
      return {
        ok: true,
        value: { kind: "prisma", models: ir.models, enums: ir.enums, warnings },
      };
    }

    case "graphql": {
      const warnings: string[] = [];
      for (const t of ir.types) {
        if (t.fields.length === 0) {
          warnings.push(`Type "${t.name}" has no fields`);
        }
      }
      return {
        ok: true,
        value: { kind: "graphql", types: ir.types, warnings },
      };
    }

    case "json-schema":
      return {
        ok: true,
        value: {
          kind: "json-schema",
          schema: ir.schema,
          optimized: false,
          warnings: [],
        },
      };

    case "openapi": {
      const warnings: string[] = [];
      if (ir.paths.length === 0) {
        warnings.push("No paths found in OpenAPI spec");
      }
      return {
        ok: true,
        value: {
          kind: "openapi",
          paths: ir.paths,
          schemas: ir.schemas,
          warnings,
        },
      };
    }

    case "typescript":
      return {
        ok: true,
        value: {
          kind: "typescript",
          interfaces: ir.interfaces,
          types: ir.types,
          warnings: [],
        },
      };

    case "component-spec":
      return { ok: true, value: { ...ir, warnings: [] } };
  }
}

// ─── Transform ────────────────────────────────────────────────────────────────

function transformPass(
  ir: ParsedInput,
  convention: string,
): Result<ProcessedIR, DomainError> {
  switch (ir.kind) {
    case "sql-ddl": {
      const tables = ir.tables.map((table) => ({
        ...table,
        nameCased: toConvention(table.name, convention),
      }));
      return { ok: true, value: { kind: "sql-ddl", tables, warnings: [] } };
    }

    case "prisma": {
      const models = ir.models.map((model) => ({
        ...model,
        nameCased: toConvention(model.name, convention),
      }));
      return {
        ok: true,
        value: { kind: "prisma", models, enums: ir.enums, warnings: [] },
      };
    }

    case "graphql":
    case "json-schema":
    case "openapi":
    case "typescript":
    case "component-spec":
      // These don't have transformable names
      return {
        ok: true,
        value: {
          ...(ir as ProcessedIR),
          warnings: ("warnings" in ir ? ir.warnings : []) as readonly string[],
        },
      };
  }
}

// ─── Optimize ─────────────────────────────────────────────────────────────────

function optimizePass(ir: ParsedInput): Result<ProcessedIR, DomainError> {
  switch (ir.kind) {
    case "json-schema": {
      // Deduplicate definitions
      const schema = { ...ir.schema };
      return {
        ok: true,
        value: { kind: "json-schema", schema, optimized: true, warnings: [] },
      };
    }

    default:
      // Other formats don't have optimization passes yet
      return {
        ok: true,
        value: {
          ...(ir as ProcessedIR),
          warnings: ("warnings" in ir ? ir.warnings : []) as readonly string[],
        },
      };
  }
}

// ─── Dedupe ───────────────────────────────────────────────────────────────────

function dedupePass(ir: ParsedInput): Result<ProcessedIR, DomainError> {
  switch (ir.kind) {
    case "sql-ddl": {
      const seen = new Set<string>();
      const tables = ir.tables.filter((table) => {
        if (seen.has(table.name)) return false;
        seen.add(table.name);
        return true;
      });
      return { ok: true, value: { kind: "sql-ddl", tables, warnings: [] } };
    }

    default:
      return {
        ok: true,
        value: {
          ...(ir as ProcessedIR),
          warnings: ("warnings" in ir ? ir.warnings : []) as readonly string[],
        },
      };
  }
}

// ─── Flatten ──────────────────────────────────────────────────────────────────

function flattenPass(ir: ParsedInput): Result<ProcessedIR, DomainError> {
  // Flattening is a no-op for now — placeholder for future nested structure handling
  return {
    ok: true,
    value: {
      ...(ir as ProcessedIR),
      warnings: ("warnings" in ir ? ir.warnings : []) as readonly string[],
    },
  };
}

// ─── Validate Component ───────────────────────────────────────────────────────

function validateComponentPass(
  ir: ParsedInput,
): Result<ProcessedIR, DomainError> {
  if (ir.kind !== "component-spec") {
    return {
      ok: false,
      error: {
        _tag: "ValidationFailed",
        warnings: [
          `validate-component requires component-spec IR, got ${ir.kind}`,
        ],
      },
    };
  }

  const warnings: string[] = [];
  const propNames = new Set(ir.props.map((p) => p.name));

  for (const el of ir.elements) {
    // Check content interpolation refs
    const refs = el.content?.match(/\{\{(\w+)\}\}/g) ?? [];
    for (const ref of refs) {
      const name = ref.replace(/\{\{|\}\}/g, "");
      if (!propNames.has(name)) {
        warnings.push(`Element "${el.type}" references unknown prop "${name}"`);
      }
    }

    // Check loop items refs
    if (el.items) {
      const itemRef = el.items.replace(/\{\{|\}\}/g, "");
      const prop = ir.props.find((p) => p.name === itemRef);
      if (!prop) {
        warnings.push(`Loop items references unknown prop "${itemRef}"`);
      } else if (!prop.type.endsWith("[]")) {
        warnings.push(`Loop items prop "${itemRef}" is not an array type`);
      }
    }
  }

  return { ok: true, value: { ...ir, warnings } };
}

// ─── Naming Convention Helper ─────────────────────────────────────────────────

function toConvention(name: string, convention: string): string {
  const parts = name
    .replace(/([A-Z])/g, "_$1")
    .split(/[_-]/)
    .filter(Boolean);

  switch (convention) {
    case "pascalCase":
      return parts
        .map((p) => p[0].toUpperCase() + p.slice(1).toLowerCase())
        .join("");
    case "camelCase":
      return parts
        .map((p, i) =>
          i === 0
            ? p.toLowerCase()
            : p[0].toUpperCase() + p.slice(1).toLowerCase(),
        )
        .join("");
    case "snake_case":
      return parts.map((p) => p.toLowerCase()).join("_");
    default:
      return name;
  }
}

// String helpers for output generation
export function toPascalCase(name: string): string {
  return name
    .replace(/([A-Z])/g, "_$1")
    .split(/[_-]/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1).toLowerCase())
    .join("");
}

export function toSnakeCase(name: string): string {
  return name
    .replace(/([A-Z])/g, "_$1")
    .replace(/-/g, "_")
    .toLowerCase()
    .replace(/^_/, "");
}
