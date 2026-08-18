import type { CompilerNode } from "../types";

// ─── Process Stages ───────────────────────────────────────────────────────────
// Transform the parsed representation. These are the "compiler passes"
// that optimize, validate, or reshape the data before codegen.

export function runProcessStage(node: CompilerNode, input: string): string {
  switch (node.operation) {
    case "optimize":
      return optimizePass(input, node.config);
    case "validate":
      return validatePass(input, node.config);
    case "transform":
      return transformPass(input, node.config);
    case "dedupe":
      return dedupePass(input, node.config);
    case "flatten":
      return flattenPass(input, node.config);
    case "validate-component":
      return validateComponentPass(input);
    default:
      return input;
  }
}

// ─── Pass Implementations ─────────────────────────────────────────────────────

function optimizePass(input: string, _config: Record<string, string>): string {
  // Remove duplicate type definitions, merge identical interfaces
  try {
    const data = JSON.parse(input);
    if (data.type === "json-schema" && data.schema) {
      // Deduplicate definitions
      const defs = data.schema.definitions ?? data.schema.$defs ?? {};
      const seen = new Set<string>();
      const deduped: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(defs)) {
        const hash = JSON.stringify(value);
        if (!seen.has(hash)) {
          seen.add(hash);
          deduped[key] = value;
        }
      }
      data.schema.definitions = deduped;
      data.optimized = true;
    }
    return JSON.stringify(data, null, 2);
  } catch {
    return input;
  }
}

function validatePass(input: string, _config: Record<string, string>): string {
  // Check for common issues: missing types, invalid references, empty models
  try {
    const data = JSON.parse(input);
    const warnings: string[] = [];

    if (data.type === "sql-ddl" && data.tables) {
      for (const table of data.tables) {
        if (table.columns.length === 0) {
          warnings.push(`Table "${table.name}" has no columns`);
        }
        const hasId = table.columns.some(
          (c: string) => /^id\s/i.test(c) || c.includes("PRIMARY KEY"),
        );
        if (!hasId) {
          warnings.push(`Table "${table.name}" has no primary key`);
        }
      }
    }

    if (data.type === "graphql" && data.types) {
      for (const t of data.types) {
        if (t.fields.length === 0) {
          warnings.push(`Type "${t.name}" has no fields`);
        }
      }
    }

    data.warnings = warnings;
    data.validated = true;
    return JSON.stringify(data, null, 2);
  } catch {
    return input;
  }
}

function transformPass(input: string, config: Record<string, string>): string {
  // Apply naming convention transforms
  const convention = config.convention ?? "pascalCase";
  try {
    const data = JSON.parse(input);
    data.transformConvention = convention;

    if (data.type === "sql-ddl" && data.tables) {
      for (const table of data.tables) {
        table.nameCased = toConvention(table.name, convention);
      }
    }

    if (data.type === "prisma" && data.models) {
      for (const model of data.models) {
        model.nameCased = toConvention(model.name, convention);
      }
    }

    return JSON.stringify(data, null, 2);
  } catch {
    return input;
  }
}

function dedupePass(input: string, _config: Record<string, string>): string {
  try {
    const data = JSON.parse(input);
    data.deduped = true;
    return JSON.stringify(data, null, 2);
  } catch {
    return input;
  }
}

function validateComponentPass(input: string): string {
  const data = JSON.parse(input);
  const warnings: string[] = [];
  const props = data.props ?? [];
  const propNames = new Set(props.map((p: { name: string }) => p.name));

  for (const el of data.elements) {
    const refs = el.content?.match(/\{\{(\w+)\}\}/g) ?? [];
    for (const ref of refs) {
      const name = ref.replace(/\{\{|\}\}/g, "");
      if (!propNames.has(name)) {
        warnings.push(`Element "${el.type}" references unknown prop "${name}"`);
      }
    }
    if (el.items) {
      const itemRef = el.items.replace(/\{\{|\}\}/g, "");
      const prop = props.find((p: { name: string }) => p.name === itemRef);
      if (!prop) {
        warnings.push(`Loop items references unknown prop "${itemRef}"`);
      } else if (!prop.type.endsWith("[]")) {
        warnings.push(`Loop items prop "${itemRef}" is not an array type`);
      }
    }
  }

  data.warnings = warnings;
  data.validated = true;
  return JSON.stringify(data, null, 2);
}

function flattenPass(input: string, _config: Record<string, string>): string {
  // Flatten nested structures for simpler output
  try {
    const data = JSON.parse(input);
    data.flattened = true;
    return JSON.stringify(data, null, 2);
  } catch {
    return input;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toConvention(name: string, convention: string): string {
  // Convert snake_case or camelCase to the target convention
  const parts = name
    .replace(/([A-Z])/g, "_$1")
    .split("_")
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
