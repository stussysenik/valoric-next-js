"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type OnConnect,
  BackgroundVariant,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import {
  InputNode,
  ProcessNode,
  OutputNode,
} from "@/components/editor/custom-nodes";
import { NodePalette, type NodeType } from "@/components/editor/node-palette";
import { Toolbar } from "@/components/editor/toolbar";
import { compile } from "@/lib/compiler/engine";
import type { CompileResult } from "@/lib/compiler/types";
import { kernels, getKernel, type KernelTemplate } from "@/lib/kernels";

// ─── Node Types Registry ──────────────────────────────────────────────────────

const nodeTypes = {
  input: InputNode,
  process: ProcessNode,
  output: OutputNode,
};

// ─── Convert Kernel Graph to React Flow ──────────────────────────────────────

function kernelToReactFlow(kernel: KernelTemplate) {
  const nodes: Node[] = kernel.graph.nodes.map((n, i) => ({
    id: n.id,
    type: n.kind,
    position: { x: i * 280 + 80, y: 200 },
    data: {
      label: n.config.label ?? n.operation,
      ...n.config,
    },
  }));

  const edges: Edge[] = kernel.graph.edges.map((e, i) => ({
    id: `e-${i}`,
    source: e.source,
    target: e.target,
    animated: true,
    style: { stroke: "#6366f1", strokeWidth: 2 },
  }));

  return { nodes, edges };
}

// ─── Generate unique node ID ─────────────────────────────────────────────────

let nodeCounter = 0;
function generateNodeId(kind: NodeType): string {
  nodeCounter += 1;
  return `node-${kind}-${nodeCounter}-${Date.now()}`;
}

// ─── Default data per node type ──────────────────────────────────────────────

function defaultNodeData(kind: NodeType): Record<string, string> {
  switch (kind) {
    case "input":
      return { label: "New Input", operation: "sql-ddl" };
    case "process":
      return { label: "New Process", operation: "transform" };
    case "output":
      return {
        label: "New Output",
        operation: "typescript",
        filename: "output.ts",
      };
  }
}

// ─── Output Panel ─────────────────────────────────────────────────────────────

function OutputPanel({
  result,
  error,
  onDownload,
  onCopy,
}: {
  result: CompileResult | null;
  error: string | null;
  onDownload: () => void;
  onCopy: () => void;
}) {
  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-destructive text-sm font-medium mb-1">
            Compilation Error
          </div>
          <p className="text-xs text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-muted-foreground text-sm">
            Paste your input and click Compile
          </div>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Generated code will appear here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-border bg-muted/30 text-[11px] text-muted-foreground">
        <span>{result.stats.outputLines} lines</span>
        <span>{result.stats.nodeCount} nodes</span>
        <span>{result.stats.passes.length} passes</span>
        <span className="font-mono">{result.format}</span>
        <div className="flex-1" />
        <button onClick={onCopy} className="text-primary hover:underline">
          Copy
        </button>
        <button onClick={onDownload} className="text-primary hover:underline">
          Download
        </button>
      </div>
      {/* Code */}
      <div className="flex-1 overflow-auto">
        <pre className="p-4 text-xs font-mono leading-relaxed text-foreground whitespace-pre">
          {result.code}
        </pre>
      </div>
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

function KernelEditor() {
  const [selectedKernelId, setSelectedKernelId] = useState(kernels[0].id);
  const [rawInput, setRawInput] = useState(kernels[0].exampleInput);
  const [result, setResult] = useState<CompileResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [graphName, setGraphName] = useState(kernels[0].graph.name);

  const kernel = useMemo(
    () => getKernel(selectedKernelId) ?? kernels[0],
    [selectedKernelId],
  );

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => kernelToReactFlow(kernel),
    [kernel],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Reset graph when kernel changes
  const handleKernelChange = useCallback(
    (id: string) => {
      const k = getKernel(id);
      if (!k) return;
      setSelectedKernelId(id);
      setRawInput(k.exampleInput);
      setResult(null);
      setError(null);
      setGraphName(k.graph.name);
      const { nodes: ns, edges: es } = kernelToReactFlow(k);
      setNodes(ns);
      setEdges(es);
    },
    [setNodes, setEdges],
  );

  // Add node from palette
  const handleAddNode = useCallback(
    (type: NodeType) => {
      const id = generateNodeId(type);
      const newNode: Node = {
        id,
        type,
        position: {
          x: 100 + Math.random() * 300,
          y: 100 + Math.random() * 200,
        },
        data: defaultNodeData(type),
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes],
  );

  // Compile
  const handleCompile = useCallback(() => {
    setCompiling(true);
    setError(null);
    try {
      // Build compiler graph from current nodes/edges
      const compilerGraph = {
        name: graphName,
        nodes: nodes.map((n) => ({
          id: n.id,
          kind: n.type as "input" | "process" | "output",
          operation: (n.data.operation as string) ?? n.type,
          config: {
            ...(n.data as Record<string, string>),
            label: (n.data.label as string) ?? n.id,
            filename: (n.data.filename as string) ?? undefined,
          },
        })),
        edges: edges.map((e) => ({ source: e.source, target: e.target })),
      };
      const res = compile(compilerGraph, rawInput);
      setResult(res);
    } catch (e: unknown) {
      const err = e as { message?: string };
      setError(err.message ?? "Unknown compilation error");
      setResult(null);
    } finally {
      setCompiling(false);
    }
  }, [nodes, edges, rawInput, graphName]);

  // Download
  const handleDownload = useCallback(() => {
    if (!result) return;
    const blob = new Blob([result.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [result]);

  // Copy
  const handleCopy = useCallback(() => {
    if (!result) return;
    navigator.clipboard.writeText(result.code);
  }, [result]);

  // Save graph to localStorage
  const handleSave = useCallback(() => {
    const data = { name: graphName, nodes, edges, rawInput };
    localStorage.setItem(
      `valoric-graph-${selectedKernelId}`,
      JSON.stringify(data),
    );
    alert(`Graph "${graphName}" saved.`);
  }, [graphName, nodes, edges, rawInput, selectedKernelId]);

  // Load graph from localStorage
  const handleLoad = useCallback(() => {
    const raw = localStorage.getItem(`valoric-graph-${selectedKernelId}`);
    if (!raw) {
      alert("No saved graph found for this kernel.");
      return;
    }
    try {
      const data = JSON.parse(raw);
      setGraphName(data.name ?? graphName);
      setNodes(data.nodes ?? []);
      setEdges(data.edges ?? []);
      setRawInput(data.rawInput ?? "");
      setResult(null);
      setError(null);
    } catch {
      alert("Failed to load graph — data is corrupted.");
    }
  }, [selectedKernelId, graphName, setNodes, setEdges]);

  // Clear graph
  const handleClear = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setResult(null);
    setError(null);
  }, [setNodes, setEdges]);

  // Export graph as JSON
  const handleExport = useCallback(() => {
    const data = { name: graphName, nodes, edges };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${graphName.replace(/\s+/g, "-").toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [graphName, nodes, edges]);

  const onConnect: OnConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: "#6366f1", strokeWidth: 2 },
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Sidebar: Kernel Selector */}
      <aside className="w-72 shrink-0 border-r border-border bg-card/50 backdrop-blur-sm flex flex-col overflow-hidden">
        <div className="px-4 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Kernel Templates
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Pick a pipeline, paste input, compile
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {kernels.map((k) => (
            <button
              key={k.id}
              onClick={() => handleKernelChange(k.id)}
              className={`w-full text-left rounded-lg border p-3 transition-all duration-150 ${
                selectedKernelId === k.id
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border bg-card hover:border-border/80 hover:bg-muted/50"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-foreground truncate">
                  {k.name}
                </span>
                {k.free ? (
                  <span className="text-[9px] font-medium text-success uppercase tracking-wider shrink-0 ml-2">
                    Free
                  </span>
                ) : (
                  <span className="text-[9px] font-medium text-primary uppercase tracking-wider shrink-0 ml-2">
                    ${(k.priceCents! / 100).toFixed(0)}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                {k.description}
              </p>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Toolbar */}
        <Toolbar
          graphName={graphName}
          onGraphNameChange={setGraphName}
          onSave={handleSave}
          onLoad={handleLoad}
          onClear={handleClear}
          onExport={handleExport}
        />

        {/* Content: Split view */}
        <div className="flex flex-1 min-h-0">
          {/* Left: Graph Canvas + Input */}
          <div className="flex flex-col w-1/2 min-w-0 border-r border-border">
            {/* Graph */}
            <div className="h-1/2 min-h-0 border-b border-border relative">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                proOptions={{ hideAttribution: true }}
                className="bg-background"
              >
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={20}
                  size={1}
                  color="#27272a"
                />
                <Controls />
                <MiniMap
                  nodeColor={(n) => {
                    if (n.type === "input") return "#6366f1";
                    if (n.type === "process") return "#8b5cf6";
                    if (n.type === "output") return "#22c55e";
                    return "#27272a";
                  }}
                  maskColor="rgba(10, 10, 10, 0.6)"
                />
              </ReactFlow>

              {/* Compile button overlay */}
              <div className="absolute top-3 right-3 z-10">
                <button
                  onClick={handleCompile}
                  disabled={compiling || !rawInput.trim()}
                  className="flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-medium border border-primary bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm shadow-primary/20 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {compiling ? (
                    <>
                      <svg
                        className="animate-spin w-3 h-3"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="opacity-25"
                        />
                        <path
                          d="M4 12a8 8 0 018-8"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="opacity-75"
                        />
                      </svg>
                      Compiling...
                    </>
                  ) : (
                    <>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      Compile
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Input */}
            <div className="h-1/2 min-h-0 flex flex-col">
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Input — {kernel.inputHint}
                </span>
                <button
                  onClick={() => setRawInput(kernel.exampleInput)}
                  className="text-[11px] text-primary hover:underline"
                >
                  Reset to example
                </button>
              </div>
              <textarea
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                className="flex-1 w-full resize-none bg-background p-4 text-xs font-mono text-foreground outline-none placeholder:text-muted-foreground/40"
                placeholder={kernel.inputHint}
                spellCheck={false}
              />
            </div>
          </div>

          {/* Right: Output + Node Palette */}
          <div className="flex flex-col w-1/2 min-w-0">
            <div className="flex items-center px-4 py-2 border-b border-border bg-muted/30">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Output — Generated Code
              </span>
            </div>
            <OutputPanel
              result={result}
              error={error}
              onDownload={handleDownload}
              onCopy={handleCopy}
            />
          </div>
        </div>
      </div>

      {/* Node Palette (far right) */}
      <NodePalette onAddNode={handleAddNode} />
    </div>
  );
}

// ─── Page Export ──────────────────────────────────────────────────────────────

export default function EditorPage() {
  return (
    <ReactFlowProvider>
      <KernelEditor />
    </ReactFlowProvider>
  );
}
