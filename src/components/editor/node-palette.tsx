"use client";

import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type NodeType = "input" | "process" | "output";

export interface PaletteItem {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  accentBg: string;
}

// ─── Palette Configuration ────────────────────────────────────────────────────

export const paletteItems: PaletteItem[] = [
  {
    type: "input",
    label: "Input Node",
    description: "Data source (kernel, config)",
    accentColor: "text-primary",
    accentBg: "bg-primary/10",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    type: "process",
    label: "Process Node",
    description: "Compiler pass operation",
    accentColor: "text-accent",
    accentBg: "bg-accent/10",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    type: "output",
    label: "Output Node",
    description: "Compilation target format",
    accentColor: "text-success",
    accentBg: "bg-success/10",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface NodePaletteProps {
  onAddNode: (type: NodeType) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NodePalette({ onAddNode }: NodePaletteProps) {
  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData("application/reactflow", type);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-card/50 backdrop-blur-sm flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Node Palette</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Drag or click to add nodes
        </p>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {paletteItems.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            onClick={() => onAddNode(item.type)}
            className={cn(
              "group flex items-center gap-3 rounded-lg border border-border bg-card p-3 cursor-grab",
              "hover:border-border/80 hover:bg-muted/50 active:cursor-grabbing",
              "transition-all duration-150",
            )}
          >
            {/* Icon */}
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                item.accentBg,
                item.accentColor,
              )}
            >
              {item.icon}
            </div>

            {/* Text */}
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                {item.label}
              </p>
              <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-border bg-card/30">
        <p className="text-[10px] text-muted-foreground text-center">
          Drag onto canvas or click to add
        </p>
      </div>
    </aside>
  );
}
