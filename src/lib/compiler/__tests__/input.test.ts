import { describe, it, expect } from "vitest";
import { runInputStage } from "../stages/input";
import type { CompilerNode } from "../types";

function makeNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return { id: "test", kind: "input", operation, config };
}

describe("runInputStage()", () => {
  describe("parseSQLDDL", () => {
    it("extracts table names and columns", () => {
      const raw = "CREATE TABLE users (id INT, name VARCHAR(100));";
      const result = runInputStage(makeNode("sql-ddl"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("sql-ddl");
      expect(parsed.tables).toHaveLength(1);
      expect(parsed.tables[0].name).toBe("users");
      expect(parsed.tables[0].columns).toEqual(["id INT", "name VARCHAR(100)"]);
    });

    it("handles IF NOT EXISTS", () => {
      const raw = "CREATE TABLE IF NOT EXISTS posts (id INT);";
      const result = runInputStage(makeNode("sql-ddl"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].name).toBe("posts");
    });

    it("skips CONSTRAINT/PRIMARY/FOREIGN/INDEX lines", () => {
      const raw = `CREATE TABLE orders (
        id INT,
        user_id INT,
        PRIMARY KEY (id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id)
      );`;
      const result = runInputStage(makeNode("sql-ddl"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].columns).toEqual(["id INT", "user_id INT"]);
    });

    it("handles DECIMAL(10,2) parentheses-aware column splitting", () => {
      const raw = "CREATE TABLE products (id INT, price DECIMAL(10,2));";
      const result = runInputStage(makeNode("sql-ddl"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.tables[0].columns).toHaveLength(2);
      expect(parsed.tables[0].columns[1]).toBe("price DECIMAL(10,2)");
    });

    it("returns graceful fallback on invalid input", () => {
      const result = runInputStage(makeNode("sql-ddl"), "not sql at all");
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("sql-ddl");
      expect(parsed.tables).toEqual([]);
    });
  });

  describe("parsePrismaSchema", () => {
    it("extracts models and enums", () => {
      const raw = `model User {
  id Int
  name String
}

enum Role {
  ADMIN
  USER
}`;
      const result = runInputStage(makeNode("prisma"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("prisma");
      expect(parsed.models).toHaveLength(1);
      expect(parsed.models[0].name).toBe("User");
      expect(parsed.enums).toContain("Role");
    });

    it("skips // comments and @@ attributes", () => {
      const raw = `model Post {
  id Int
  title String
  // this is a comment
  @@index([title])
}`;
      const result = runInputStage(makeNode("prisma"), raw);
      const parsed = JSON.parse(result);

      const fields = parsed.models[0].fields;
      expect(fields).toEqual(["id Int", "title String"]);
      expect(fields.some((f: string) => f.includes("@@"))).toBe(false);
    });
  });

  describe("parseGraphQLSchema", () => {
    it("extracts object types and enums", () => {
      const raw = `type User {
  id: ID!
  name: String!
}

enum Status {
  ACTIVE
  INACTIVE
}`;
      const result = runInputStage(makeNode("graphql"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("graphql");
      expect(parsed.types).toHaveLength(2);
      expect(parsed.types[0].kind).toBe("object");
      expect(parsed.types[1].kind).toBe("enum");
    });
  });

  describe("parseOpenAPI", () => {
    it("extracts path keys and schema count", () => {
      const raw = JSON.stringify({
        paths: { "/users": {}, "/posts": {} },
        schema: { User: {}, Post: {}, Comment: {} },
      });
      const result = runInputStage(makeNode("openapi"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("openapi");
      expect(parsed.paths).toHaveLength(2);
      expect(parsed.schemaCount).toBe(3);
    });
  });

  describe("parseJSONSchema", () => {
    it("extracts title and definitions", () => {
      const raw = JSON.stringify({
        title: "User",
        definitions: ["Profile", "Settings"],
      });
      const result = runInputStage(makeNode("json-schema"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("json-schema");
      expect(parsed.title).toBe("User");
      expect(parsed.definitions).toEqual(["Profile", "Settings"]);
    });
  });

  describe("parseTypeScriptTypes", () => {
    it("extracts interfaces and type aliases", () => {
      const raw = `interface User { id: number; }
type ID = string;`;
      const result = runInputStage(makeNode("typescript"), raw);
      const parsed = JSON.parse(result);

      expect(parsed.type).toBe("typescript");
      expect(parsed.interfaces).toHaveLength(1);
      expect(parsed.interfaces[0].name).toBe("User");
      expect(parsed.types).toHaveLength(1);
      expect(parsed.types[0].name).toBe("ID");
    });
  });

  it("passes through input for unknown operation", () => {
    const raw = "raw input data";
    const result = runInputStage(makeNode("unknown-op"), raw);
    expect(result).toBe(raw);
  });
});
