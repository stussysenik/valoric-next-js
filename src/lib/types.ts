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

export interface GraphNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, unknown>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface Graph {
  id: string;
  name: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  createdAt: string;
  updatedAt: string;
}
