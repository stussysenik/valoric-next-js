import type { CompilerNode, CompileError } from "../types";

// Shared parsed data shape (defined here to avoid circular imports)
interface ParsedData {
  type?: string;
  tables?: Array<{ name: string; columns: string[]; nameCased?: string }>;
  types?: Array<{ name: string; kind: string; fields: string[] }>;
  paths?: Record<string, Record<string, { operationId?: string }>>;
  schema?: Record<string, unknown>;
  definitions?: string[];
  models?: Array<{ name: string; fields: string[]; nameCased?: string }>;
  enums?: string[];
  interfaces?: Array<{ name: string; body: string }>;
  title?: string;
  properties?: Record<
    string,
    { type?: string; items?: Record<string, unknown> }
  >;
  required?: string[];
  optimized?: boolean;
  validated?: boolean;
  warnings?: string[];
  [key: string]: unknown;
}

// ─── Input Stages ─────────────────────────────────────────────────────────────
// Parse raw input into an internal representation for the pipeline.

export function runInputStage(node: CompilerNode, rawInput: string): string {
  switch (node.operation) {
    case "openapi":
      return parseOpenAPISpec(rawInput, node.config);
    case "json-schema":
      return parseJSONSchema(rawInput, node.config);
    case "sql-ddl":
      return parseSQLDDL(rawInput, node.config);
    case "graphql":
      return parseGraphQLSchema(rawInput, node.config);
    case "prisma":
      return parsePrismaSchema(rawInput, node.config);
    case "typescript":
      return parseTypeScriptTypes(rawInput, node.config);
    case "component-spec":
      return parseComponentSpec(rawInput, node.config);
    default:
      return rawInput;
  }
}

// ─── Parsers ──────────────────────────────────────────────────────────────────

function parseOpenAPISpec(
  raw: string,
  _config: Record<string, string>,
): string {
  try {
    const spec = JSON.parse(raw) as ParsedData;
    const paths = (spec.paths as Record<string, Record<string, unknown>>) ?? {};
    const schemas = (spec.schema as Record<string, unknown>) ?? {};
    const pathKeys = Object.keys(paths);
    const schemaCount = Object.keys(schemas).length;
    return JSON.stringify(
      {
        type: "openapi",
        paths: pathKeys,
        schemaCount,
        schema: schemas,
        pathMap: paths,
      },
      null,
      2,
    );
  } catch {
    return JSON.stringify({ type: "openapi", raw: raw.slice(0, 500) });
  }
}

function parseJSONSchema(raw: string, _config: Record<string, string>): string {
  try {
    const schema = JSON.parse(raw) as ParsedData;
    const definitions = (schema.definitions as string[]) ?? [];
    return JSON.stringify(
      {
        type: "json-schema",
        title: schema.title ?? "Untitled",
        definitions,
        schema,
      },
      null,
      2,
    );
  } catch {
    return JSON.stringify({ type: "json-schema", raw: raw.slice(0, 500) });
  }
}

function parseSQLDDL(raw: string, _config: Record<string, string>): string {
  // Extract CREATE TABLE statements — lightweight regex-based parsing
  const tables: { name: string; columns: string[] }[] = [];
  const tableRegex =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([\s\S]*?)\);/gi;
  let match;
  while ((match = tableRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const columns = splitColumns(body).filter(
      (c) =>
        c.length > 0 &&
        !c.startsWith("CONSTRAINT") &&
        !c.startsWith("PRIMARY") &&
        !c.startsWith("FOREIGN") &&
        !c.startsWith("UNIQUE") &&
        !c.startsWith("INDEX"),
    );
    tables.push({ name, columns });
  }
  return JSON.stringify({ type: "sql-ddl", tables }, null, 2);
}

// Split on commas but respect parentheses — DECIMAL(10,2) stays intact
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

function parseGraphQLSchema(
  raw: string,
  _config: Record<string, string>,
): string {
  const types: { name: string; kind: string; fields: string[] }[] = [];
  const typeRegex = /type\s+(\w+)(?:\s+implements\s+[\w\s&]+)?\s*\{([^}]+)\}/g;
  let match;
  while ((match = typeRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields = body
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#"));
    types.push({ name, kind: "object", fields });
  }
  // Also extract enums
  const enumRegex = /enum\s+(\w+)\s*\{([^}]+)\}/g;
  while ((match = enumRegex.exec(raw)) !== null) {
    types.push({
      name: match[1],
      kind: "enum",
      fields: match[2]
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    });
  }
  return JSON.stringify({ type: "graphql", types }, null, 2);
}

function parsePrismaSchema(
  raw: string,
  _config: Record<string, string>,
): string {
  const models: { name: string; fields: string[] }[] = [];
  const modelRegex = /model\s+(\w+)\s*\{([\s\S]*?)\}/g;
  let match;
  while ((match = modelRegex.exec(raw)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields = body
      .split("\n")
      .map((l) => l.trim())
      .filter(
        (l) => l.length > 0 && !l.startsWith("//") && !l.startsWith("@@"),
      );
    models.push({ name, fields });
  }
  // Also extract enums
  const enumRegex = /enum\s+(\w+)\s*\{([\s\S]*?)\}/g;
  const enums: string[] = [];
  while ((match = enumRegex.exec(raw)) !== null) {
    enums.push(match[1]);
  }
  return JSON.stringify({ type: "prisma", models, enums }, null, 2);
}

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

function parseComponentSpec(
  raw: string,
  _config: Record<string, string>,
): string {
  const spec = JSON.parse(raw);
  if (!spec.name || typeof spec.name !== "string") {
    throw {
      message: "Component spec requires a 'name' string",
    } as CompileError;
  }
  if (!Array.isArray(spec.elements) || spec.elements.length === 0) {
    throw {
      message: "Component spec requires a non-empty 'elements' array",
    } as CompileError;
  }
  for (const el of spec.elements) {
    if (!ELEMENT_ALLOWLIST.has(el.type)) {
      throw { message: `Unknown element type: "${el.type}"` } as CompileError;
    }
  }
  return JSON.stringify(
    {
      type: "component-spec",
      name: spec.name,
      props: spec.props ?? [],
      variant: spec.variant ?? "default",
      elements: spec.elements,
    },
    null,
    2,
  );
}

function parseTypeScriptTypes(
  raw: string,
  _config: Record<string, string>,
): string {
  // Extract interface and type declarations
  const interfaces: { name: string; body: string }[] = [];
  const interfaceRegex =
    /interface\s+(\w+)(?:\s+extends\s+[\w,\s]+)?\s*\{([\s\S]*?)\}/g;
  let match;
  while ((match = interfaceRegex.exec(raw)) !== null) {
    interfaces.push({ name: match[1], body: match[2].trim() });
  }
  const types: { name: string; body: string }[] = [];
  const typeRegex = /type\s+(\w+)\s*=\s*([^;]+);/g;
  while ((match = typeRegex.exec(raw)) !== null) {
    types.push({ name: match[1], body: match[2].trim() });
  }
  return JSON.stringify({ type: "typescript", interfaces, types }, null, 2);
}
