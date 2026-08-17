import { NextRequest, NextResponse } from "next/server";
import type { Graph } from "@/lib/types";

// In-memory store (replace with Supabase in production)
const graphs: Map<string, Graph> = new Map();

export async function GET() {
  const allGraphs = Array.from(graphs.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
  return NextResponse.json({ graphs: allGraphs });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, nodes, edges } = body;

    if (!name || !nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: name, nodes, edges" },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const graph: Graph = {
      id: id || `graph_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      name,
      nodes,
      edges,
      createdAt: now,
      updatedAt: now,
    };

    graphs.set(graph.id, graph);

    return NextResponse.json({ graph }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, nodes, edges } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Missing required field: id" },
        { status: 400 },
      );
    }

    const existing = graphs.get(id);
    if (!existing) {
      return NextResponse.json({ error: "Graph not found" }, { status: 404 });
    }

    const updated: Graph = {
      ...existing,
      name: name || existing.name,
      nodes: nodes || existing.nodes,
      edges: edges || existing.edges,
      updatedAt: new Date().toISOString(),
    };

    graphs.set(id, updated);

    return NextResponse.json({ graph: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Missing required parameter: id" },
      { status: 400 },
    );
  }

  const existed = graphs.has(id);
  graphs.delete(id);

  if (!existed) {
    return NextResponse.json({ error: "Graph not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
