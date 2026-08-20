// ─── Input Stages ─────────────────────────────────────────────────────────────
// Parse raw input into a type-safe intermediate representation (IR).
// Each parser returns a specific ParsedInput variant — no optional fields, no index signature.

import { Effect } from "effect";
import type {
  CompilerNode,
  ParsedInput,
  SqlTable,
  SqlColumn,
  PrismaModel,
  PrismaField,
  GraphqlType,
  GraphqlField,
  JsonProperty,
  OpenApiPath,
  OpenApiOperation,
  OpenApiSchema,
  TsInterface,
  TsType,
  ComponentProp,
  ComponentElement,
} from "../types";
import type { Result, DomainError } from "../../../domain/types";
import { err } from "../../../domain/types";
import { toEffect } from "./effect";

// ─── Element allowlist for component specs ────────────────────────────────────

const ELEMENT_ALLOWLIST = new Set([
  "div",
  "section",
  "article",
  "header",
  "footer",
  "main",
  "nav",
  "aside",
  "span",
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "button",
  "a",
  "img",
  "form",
  "input",
  "textarea",
  "select",
  "label",
  "table",
  "thead",
  "tbody",
  "tr",
  "td",
  "th",
]);

// ─── Main entry point ─────────────────────────────────────────────────────────

export function runInputStage(
  node: CompilerNode,
  rawInput: string,
): Effect.Effect<ParsedInput, DomainError, never> {
  switch (node.operation) {
    case "sql-ddl":
      return toEffect(parseSQLDDL(rawInput));
    case "prisma":
      return toEffect(parsePrismaSchema(rawInput));
    case "json-schema":
      return toEffect(parseJSONSchema(rawInput));
    case "openapi":
      return toEffect(parseOpenAPISpec(rawInput));
    case "graphql":
      return toEffect(parseGraphQLSchema(rawInput));
    case "typescript":
      return toEffect(parseTypeScriptTypes(rawInput));
    case "component-spec":
      return toEffect(parseComponentSpec(rawInput));
    default:
      return toEffect(
        err({
          _tag: "ParseError",
          stage: "input",
          message: `Unknown operation: ${node.operation}`,
        }),
      );
  }
}

// ─── SQL DDL Parser ───────────────────────────────────────────────────────────

function parseSQLDDL(raw: string): Result<ParsedInput, DomainError> {
  const tables: SqlTable[] = [];
  const tableRegex =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([\s\S]*?)\);/gi;
  let match;

  while ((match = tableRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const columns = parseSQLColumns(body);
    tables.push({ name, columns });
  }

  return { ok: true, value: { kind: "sql-ddl", tables } };
}

function parseSQLColumns(body: string): SqlColumn[] {
  const columns: SqlColumn[] = [];
  const rawColumns = splitColumns(body);

  for (const raw of rawColumns) {
    const trimmed = raw.trim();
    if (
      trimmed.length === 0 ||
      trimmed.startsWith("CONSTRAINT") ||
      trimmed.startsWith("PRIMARY") ||
      trimmed.startsWith("FOREIGN") ||
      trimmed.startsWith("UNIQUE") ||
      trimmed.startsWith("INDEX")
    ) {
      continue;
    }

    const parts = trimmed.split(/\s+/);
    const name = parts[0];
    const type = parts[1] ?? "TEXT";
    const isPrimary = trimmed.includes("PRIMARY KEY");
    const isNotNull = parts.includes("NOT") && parts.includes("NULL");
    const nullable = !isPrimary && !isNotNull;

    columns.push({ name, type: type.replace(/,?$/, ""), nullable, isPrimary });
  }

  return columns;
}

function splitColumns(body: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = "";

  for (const char of body) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === "," && depth === 0) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  if (current.trim()) result.push(current.trim());
  return result;
}

// ─── Prisma Schema Parser ─────────────────────────────────────────────────────

function parsePrismaSchema(raw: string): Result<ParsedInput, DomainError> {
  const models: PrismaModel[] = [];
  const modelRegex = /model\s+(\w+)\s*\{([\s\S]*?)\}/g;
  let match;

  while ((match = modelRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields = parsePrismaFields(body);
    models.push({ name, fields });
  }

  const enums: string[] = [];
  const enumRegex = /enum\s+(\w+)\s*\{([\s\S]*?)\}/g;
  while ((match = enumRegex.exec(raw)) !== null) {
    enums.push(match[1]);
  }

  return { ok: true, value: { kind: "prisma", models, enums } };
}

function parsePrismaFields(body: string): PrismaField[] {
  const fields: PrismaField[] = [];
  const lines = body.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.length === 0 ||
      trimmed.startsWith("//") ||
      trimmed.startsWith("@@")
    ) {
      continue;
    }

    const parts = trimmed.split(/\s+/);
    if (parts.length < 2) continue;

    const name = parts[0];
    const type = parts[1];
    const nullable = type.endsWith("?");
    const isArray = type.endsWith("[]");
    const isId = trimmed.includes("@id");

    fields.push({
      name,
      type: type.replace(/\?$/, "").replace(/\[\]$/, ""),
      nullable,
      isArray,
      isId,
    });
  }

  return fields;
}

// ─── JSON Schema Parser ───────────────────────────────────────────────────────

function parseJSONSchema(raw: string): Result<ParsedInput, DomainError> {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: {
        _tag: "ParseError",
        stage: "json-schema",
        message: "Invalid JSON",
      },
    };
  }

  const properties: JsonProperty[] = [];
  const props = (parsed.properties as Record<string, unknown>) ?? {};
  const required = (parsed.required as string[]) ?? [];

  for (const [key, value] of Object.entries(props)) {
    const v = value as Record<string, unknown>;
    const type = (v.type as string) ?? "unknown";
    const isArray = type === "array";
    const items = v.items as { readonly type: string } | undefined;

    properties.push({
      name: key,
      type: isArray ? (items?.type ?? "unknown") : type,
      items,
      isArray,
    });
  }

  return {
    ok: true,
    value: {
      kind: "json-schema",
      schema: {
        title: (parsed.title as string) ?? "Untitled",
        properties,
        required,
      },
    },
  };
}

// ─── OpenAPI Spec Parser ──────────────────────────────────────────────────────

function parseOpenAPISpec(raw: string): Result<ParsedInput, DomainError> {
  let spec: Record<string, unknown>;
  try {
    spec = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: { _tag: "ParseError", stage: "openapi", message: "Invalid JSON" },
    };
  }

  const paths = (spec.paths as Record<string, Record<string, unknown>>) ?? {};
  const schemas =
    ((spec.components as Record<string, unknown>)?.schemas as Record<
      string,
      unknown
    >) ?? {};

  const openApiPaths: OpenApiPath[] = [];
  for (const [path, methods] of Object.entries(paths)) {
    const operations: OpenApiOperation[] = [];
    for (const [method, details] of Object.entries(methods)) {
      const d = details as Record<string, unknown>;
      operations.push({
        method: method.toUpperCase(),
        operationId:
          (d.operationId as string) ??
          `${method}${path.replace(/[^a-zA-Z0-9]/g, "_")}`,
      });
    }
    openApiPaths.push({ path, methods: operations });
  }

  const openApiSchemas: OpenApiSchema[] = [];
  for (const [name, definition] of Object.entries(schemas)) {
    openApiSchemas.push({
      name,
      definition: definition as Record<string, unknown>,
    });
  }

  return {
    ok: true,
    value: { kind: "openapi", paths: openApiPaths, schemas: openApiSchemas },
  };
}

// ─── GraphQL Schema Parser ────────────────────────────────────────────────────

function parseGraphQLSchema(raw: string): Result<ParsedInput, DomainError> {
  const types: GraphqlType[] = [];

  // Parse object types
  const typeRegex = /type\s+(\w+)(?:\s+implements\s+[\w\s&]+)?\s*\{([^}]+)\}/g;
  let match;
  while ((match = typeRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields = parseGraphQLFields(body);
    types.push({ name, kind: "object", fields });
  }

  // Parse enums
  const enumRegex = /enum\s+(\w+)\s*\{([^}]+)\}/g;
  while ((match = enumRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields = body
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((name) => ({ name, type: name, required: true }));
    types.push({ name, kind: "enum", fields });
  }

  return { ok: true, value: { kind: "graphql", types } };
}

function parseGraphQLFields(body: string): GraphqlField[] {
  // Split by newline or by semicolons/field patterns for single-line formats
  const normalized = body.replace(/\s+/g, " ").trim();
  const lines = normalized.includes("\n")
    ? normalized.split("\n")
    : normalized.split(/(?=\s+[a-zA-Z_]\w*\s*:)/);

  return lines
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"))
    .map((field) => {
      const parts = field.split(":");
      const name = parts[0].trim();
      const type = (parts[1]?.trim() ?? "string").replace("!", "");
      const required = field.includes("!");
      return { name, type, required };
    });
}

// ─── TypeScript Types Parser ──────────────────────────────────────────────────

function parseTypeScriptTypes(raw: string): Result<ParsedInput, DomainError> {
  const interfaces: TsInterface[] = [];
  const interfaceRegex =
    /interface\s+(\w+)(?:\s+extends\s+[\w,\s]+)?\s*\{([\s\S]*?)\}/g;
  let match;
  while ((match = interfaceRegex.exec(raw)) !== null) {
    interfaces.push({ name: match[1], body: match[2].trim() });
  }

  const types: TsType[] = [];
  const typeRegex = /type\s+(\w+)\s*=\s*([^;]+);/g;
  while ((match = typeRegex.exec(raw)) !== null) {
    types.push({ name: match[1], body: match[2].trim() });
  }

  return { ok: true, value: { kind: "typescript", interfaces, types } };
}

// ─── Component Spec Parser ────────────────────────────────────────────────────

function parseComponentSpec(raw: string): Result<ParsedInput, DomainError> {
  let spec: Record<string, unknown>;
  try {
    spec = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: {
        _tag: "ParseError",
        stage: "component-spec",
        message: "Invalid JSON",
      },
    };
  }

  if (!spec.name || typeof spec.name !== "string") {
    return {
      ok: false,
      error: {
        _tag: "ParseError",
        stage: "component-spec",
        message: "Component spec requires a 'name' string",
      },
    };
  }

  const elements = spec.elements as Record<string, unknown>[];
  if (!Array.isArray(elements) || elements.length === 0) {
    return {
      ok: false,
      error: {
        _tag: "ParseError",
        stage: "component-spec",
        message: "Component spec requires a non-empty 'elements' array",
      },
    };
  }

  for (const el of elements) {
    if (!ELEMENT_ALLOWLIST.has(el.type as string)) {
      return {
        ok: false,
        error: {
          _tag: "ParseError",
          stage: "component-spec",
          message: `Unknown element type: "${el.type}"`,
        },
      };
    }
  }

  const props = (spec.props as ComponentProp[]) ?? [];
  const variant = (spec.variant as string) ?? "default";

  return {
    ok: true,
    value: {
      kind: "component-spec",
      name: spec.name as string,
      props,
      variant,
      elements: elements as unknown as ComponentElement[],
    },
  };
}
