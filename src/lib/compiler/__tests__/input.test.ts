import { describe, it, expect } from "vitest";
import { runInputStage as _runInputStage } from "../stages/input";
import type { CompilerNode } from "../types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runInputStage = (node: CompilerNode, rawInput: string) =>
  runEffect(_runInputStage(node, rawInput));

function makeNode(
  operation: string,
  config: Record<string, string> = {},
): CompilerNode {
  return {
    id: createNodeId("test"),
    kind: "input",
    operation,
    config: { label: "test", ...config },
  } as unknown as CompilerNode;
}

describe("runInputStage()", () => {
  describe("parseSQLDDL", () => {
    it("extracts table names and columns", () => {
      const raw = "CREATE TABLE users (id INT, name VARCHAR(100));";
      const result = runInputStage(makeNode("sql-ddl"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("sql-ddl");
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables).toHaveLength(1);
        expect(result.value.tables[0].name).toBe("users");
        expect(result.value.tables[0].columns).toHaveLength(2);
      }
    });

    it("handles IF NOT EXISTS", () => {
      const raw = "CREATE TABLE IF NOT EXISTS posts (id INT);";
      const result = runInputStage(makeNode("sql-ddl"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables[0].name).toBe("posts");
      }
    });

    it("handles multiple tables", () => {
      const raw = `
        CREATE TABLE users (id INT);
        CREATE TABLE posts (id INT);
      `;
      const result = runInputStage(makeNode("sql-ddl"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables).toHaveLength(2);
        expect(result.value.tables[0].name).toBe("users");
        expect(result.value.tables[1].name).toBe("posts");
      }
    });

    it("respects nullable and primary key flags", () => {
      const raw =
        "CREATE TABLE t (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, bio TEXT);";
      const result = runInputStage(makeNode("sql-ddl"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        const cols = result.value.tables[0].columns;
        expect(cols[0].isPrimary).toBe(true);
        expect(cols[0].nullable).toBe(false);
        expect(cols[1].nullable).toBe(false); // NOT NULL
        expect(cols[2].nullable).toBe(true); // nullable
      }
    });

    it("handles empty input gracefully", () => {
      const result = runInputStage(makeNode("sql-ddl"), "");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "sql-ddl") {
        expect(result.value.tables).toHaveLength(0);
      }
    });
  });

  describe("parsePrismaSchema", () => {
    it("extracts models and fields", () => {
      const raw = `model User {
        id    Int    @id @default(autoincrement())
        email String @unique
        name  String?
      }`;
      const result = runInputStage(makeNode("prisma"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("prisma");
      if (result.value.kind === "prisma") {
        expect(result.value.models).toHaveLength(1);
        expect(result.value.models[0].name).toBe("User");
        expect(result.value.models[0].fields).toHaveLength(3);
      }
    });

    it("handles nullable and array fields", () => {
      const raw = `model Post {
        id       Int     @id
        title    String
        tags     String[]
        author   User?
      }`;
      const result = runInputStage(makeNode("prisma"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "prisma") {
        const fields = result.value.models[0].fields;
        expect(fields[0].isId).toBe(true);
        expect(fields[0].nullable).toBe(false);
        expect(fields[2].isArray).toBe(true);
        expect(fields[3].nullable).toBe(true);
      }
    });

    it("extracts enums", () => {
      const raw = `model User {
        role Role
      }

      enum Role {
        ADMIN
        USER
      }`;
      const result = runInputStage(makeNode("prisma"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "prisma") {
        expect(result.value.enums).toContain("Role");
      }
    });
  });

  describe("parseJSONSchema", () => {
    it("parses properties and required fields", () => {
      const raw = JSON.stringify({
        title: "User",
        type: "object",
        required: ["id", "email"],
        properties: {
          id: { type: "integer" },
          email: { type: "string" },
          name: { type: "string" },
        },
      });
      const result = runInputStage(makeNode("json-schema"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("json-schema");
      if (result.value.kind === "json-schema") {
        expect(result.value.schema.title).toBe("User");
        expect(result.value.schema.properties).toHaveLength(3);
        expect(result.value.schema.required).toEqual(["id", "email"]);
      }
    });

    it("handles array types", () => {
      const raw = JSON.stringify({
        title: "Tags",
        type: "object",
        properties: {
          items: { type: "array", items: { type: "string" } },
        },
      });
      const result = runInputStage(makeNode("json-schema"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "json-schema") {
        expect(result.value.schema.properties[0].isArray).toBe(true);
      }
    });

    it("returns error on invalid JSON", () => {
      const result = runInputStage(makeNode("json-schema"), "not valid json");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error._tag).toBe("ParseError");
      }
    });
  });

  describe("parseOpenAPISpec", () => {
    it("extracts paths and operations", () => {
      const raw = JSON.stringify({
        openapi: "3.0.0",
        paths: {
          "/users": {
            get: { operationId: "listUsers" },
            post: { operationId: "createUser" },
          },
        },
      });
      const result = runInputStage(makeNode("openapi"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("openapi");
      if (result.value.kind === "openapi") {
        expect(result.value.paths).toHaveLength(1);
        expect(result.value.paths[0].path).toBe("/users");
        expect(result.value.paths[0].methods).toHaveLength(2);
      }
    });

    it("returns error on invalid JSON", () => {
      const result = runInputStage(makeNode("openapi"), "{ invalid }");

      expect(result.ok).toBe(false);
    });
  });

  describe("parseGraphQLSchema", () => {
    it("extracts types and fields", () => {
      const raw = `type User {
        id: ID!
        email: String!
        name: String
      }`;
      const result = runInputStage(makeNode("graphql"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("graphql");
      if (result.value.kind === "graphql") {
        expect(result.value.types).toHaveLength(1);
        expect(result.value.types[0].name).toBe("User");
        expect(result.value.types[0].fields).toHaveLength(3);
      }
    });

    it("extracts enums", () => {
      const raw = `enum Role {
        ADMIN
        USER
      }`;
      const result = runInputStage(makeNode("graphql"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "graphql") {
        expect(result.value.types[0].kind).toBe("enum");
        expect(result.value.types[0].fields).toHaveLength(2);
      }
    });

    it("marks required fields", () => {
      const raw = `type T { id: ID! name: String }`;
      const result = runInputStage(makeNode("graphql"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "graphql") {
        expect(result.value.types[0].fields[0].required).toBe(true);
        expect(result.value.types[0].fields[1].required).toBe(false);
      }
    });
  });

  describe("parseTypeScriptTypes", () => {
    it("extracts interfaces", () => {
      const raw = `interface User {
        id: number;
        name: string;
      }`;
      const result = runInputStage(makeNode("typescript"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.kind).toBe("typescript");
      if (result.value.kind === "typescript") {
        expect(result.value.interfaces).toHaveLength(1);
        expect(result.value.interfaces[0].name).toBe("User");
      }
    });

    it("extracts type aliases", () => {
      const raw = `type ID = string;`;
      const result = runInputStage(makeNode("typescript"), raw);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      if (result.value.kind === "typescript") {
        expect(result.value.types).toHaveLength(1);
        expect(result.value.types[0].name).toBe("ID");
      }
    });
  });
});
