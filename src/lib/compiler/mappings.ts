// ─── Pure Type-Mapping Functions ──────────────────────────────────────────────
// Each mapping is a pure function: source-type → target-type string.
// No I/O, no randomness, no side effects. Same input → same output, always.
// Importable and testable in isolation — no pipeline graph required.

// ─── SQL → target ─────────────────────────────────────────────────────────────

export function sqlToTS(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (
    t.startsWith("INT") ||
    t.startsWith("SERIAL") ||
    t.startsWith("BIGINT") ||
    t.startsWith("SMALLINT")
  )
    return "number";
  if (
    t.startsWith("VARCHAR") ||
    t.startsWith("TEXT") ||
    t.startsWith("CHAR") ||
    t.startsWith("UUID")
  )
    return "string";
  if (t.startsWith("BOOL")) return "boolean";
  if (t.startsWith("TIMESTAMP") || t.startsWith("DATE") || t.startsWith("TIME"))
    return "Date";
  if (
    t.startsWith("FLOAT") ||
    t.startsWith("DOUBLE") ||
    t.startsWith("DECIMAL") ||
    t.startsWith("NUMERIC")
  )
    return "number";
  if (t.startsWith("JSON") || t.startsWith("JSONB"))
    return "Record<string, unknown>";
  return "unknown";
}

export function sqlToZod(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (t.startsWith("INT") || t.startsWith("SERIAL") || t.startsWith("BIGINT"))
    return "z.number().int()";
  if (t.startsWith("VARCHAR") || t.startsWith("TEXT") || t.startsWith("CHAR"))
    return "z.string()";
  if (t.startsWith("BOOL")) return "z.boolean()";
  if (t.startsWith("TIMESTAMP") || t.startsWith("DATE"))
    return "z.string().datetime()";
  if (
    t.startsWith("FLOAT") ||
    t.startsWith("DOUBLE") ||
    t.startsWith("DECIMAL")
  )
    return "z.number()";
  if (t.startsWith("JSON") || t.startsWith("JSONB"))
    return "z.record(z.unknown())";
  return "z.unknown()";
}

export function sqlToRust(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (t.startsWith("INT") || t.startsWith("SERIAL")) return "i32";
  if (t.startsWith("BIGINT")) return "i64";
  if (t.startsWith("SMALLINT")) return "i16";
  if (
    t.startsWith("VARCHAR") ||
    t.startsWith("TEXT") ||
    t.startsWith("CHAR") ||
    t.startsWith("UUID")
  )
    return "String";
  if (t.startsWith("BOOL")) return "bool";
  if (t.startsWith("TIMESTAMP") || t.startsWith("DATE")) return "String";
  if (t.startsWith("FLOAT") || t.startsWith("DOUBLE")) return "f64";
  if (t.startsWith("DECIMAL") || t.startsWith("NUMERIC")) return "f64";
  if (t.startsWith("JSON") || t.startsWith("JSONB")) return "serde_json::Value";
  return "String";
}

export function sqlToGo(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (t.startsWith("INT") || t.startsWith("SERIAL")) return "int";
  if (t.startsWith("BIGINT")) return "int64";
  if (t.startsWith("SMALLINT")) return "int16";
  if (
    t.startsWith("VARCHAR") ||
    t.startsWith("TEXT") ||
    t.startsWith("CHAR") ||
    t.startsWith("UUID")
  )
    return "string";
  if (t.startsWith("BOOL")) return "bool";
  if (t.startsWith("TIMESTAMP") || t.startsWith("DATE")) return "time.Time";
  if (
    t.startsWith("FLOAT") ||
    t.startsWith("DOUBLE") ||
    t.startsWith("DECIMAL")
  )
    return "float64";
  if (t.startsWith("JSON") || t.startsWith("JSONB"))
    return "map[string]interface{}";
  return "interface{}";
}

export function sqlToPython(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (t.startsWith("INT") || t.startsWith("SERIAL") || t.startsWith("BIGINT"))
    return "int";
  if (
    t.startsWith("VARCHAR") ||
    t.startsWith("TEXT") ||
    t.startsWith("CHAR") ||
    t.startsWith("UUID")
  )
    return "str";
  if (t.startsWith("BOOL")) return "bool";
  if (t.startsWith("TIMESTAMP") || t.startsWith("DATE")) return "str";
  if (
    t.startsWith("FLOAT") ||
    t.startsWith("DOUBLE") ||
    t.startsWith("DECIMAL")
  )
    return "float";
  if (t.startsWith("JSON") || t.startsWith("JSONB")) return "dict";
  return "str";
}

// ─── Prisma → target ───────────────────────────────────────────────────────────

export function prismaToTS(prismaType: string): string {
  switch (prismaType) {
    case "Int":
      return "number";
    case "String":
      return "string";
    case "Boolean":
      return "boolean";
    case "DateTime":
      return "Date";
    case "Float":
    case "Decimal":
      return "number";
    case "Json":
      return "Record<string, unknown>";
    case "BigInt":
      return "bigint";
    default:
      return prismaType;
  }
}

export function prismaToZod(prismaType: string): string {
  switch (prismaType) {
    case "Int":
      return "z.number().int()";
    case "String":
      return "z.string()";
    case "Boolean":
      return "z.boolean()";
    case "DateTime":
      return "z.string().datetime()";
    case "Float":
    case "Decimal":
      return "z.number()";
    case "Json":
      return "z.record(z.unknown())";
    case "BigInt":
      return "z.bigint()";
    default:
      return `z.custom<${prismaType}>()`;
  }
}

export function prismaToSQL(prismaType: string): string {
  switch (prismaType) {
    case "Int":
      return "INTEGER";
    case "String":
      return "TEXT";
    case "Boolean":
      return "BOOLEAN";
    case "DateTime":
      return "TIMESTAMP";
    case "Float":
    case "Decimal":
      return "DECIMAL";
    case "Json":
      return "JSONB";
    case "BigInt":
      return "BIGINT";
    default:
      return "TEXT";
  }
}

// ─── GraphQL → TypeScript ──────────────────────────────────────────────────────

export function graphqlToTS(gqlType: string): string {
  switch (gqlType) {
    case "Int":
      return "number";
    case "Float":
      return "number";
    case "String":
      return "string";
    case "Boolean":
      return "boolean";
    case "ID":
      return "string";
    default:
      return gqlType;
  }
}
