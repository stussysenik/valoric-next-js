// ─── Data exports for Valoric ─────────────────────────────────────────────────
// Legacy data. Kernel templates have moved to @/lib/kernels.
// This file exists for backward compatibility.

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: "template" | "compiler" | "compute";
  image?: string;
  features: string[];
  popular?: boolean;
}

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Kernels" },
  { href: "/editor", label: "Editor" },
  { href: "/store", label: "Store" },
];

export const features = [
  {
    title: "SQL DDL → Any Language",
    description:
      "Paste CREATE TABLE statements. Generate TypeScript, Rust, Go, Python, or Zod schemas automatically.",
    icon: "database",
  },
  {
    title: "Prisma Schema → Types & Hooks",
    description:
      "Convert Prisma models to standalone TypeScript interfaces, Zod schemas, or React data-fetching hooks.",
    icon: "billing",
  },
  {
    title: "JSON Schema → TypeScript",
    description:
      "Paste a JSON Schema. Get fully typed TypeScript interfaces with correct optional/required fields.",
    icon: "shield",
  },
  {
    title: "GraphQL → TypeScript Enums",
    description:
      "Extract types and enums from your GraphQL schema. Generate typed interfaces for every type.",
    icon: "canvas",
  },
  {
    title: "OpenAPI → Typed API Client",
    description:
      "Paste an OpenAPI 3.x spec. Get a complete TypeScript API client with typed methods for every endpoint.",
    icon: "edge",
  },
  {
    title: "100% Client-Side",
    description:
      "No server round-trip. Your schema never leaves the browser. Compile instantly, download immediately.",
    icon: "api",
  },
];
