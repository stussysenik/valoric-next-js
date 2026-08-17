"use client";

import { cn } from "@/lib/utils";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ToolbarProps {
  graphName: string;
  onGraphNameChange: (name: string) => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onExport: () => void;
}

// ─── Button Variant ───────────────────────────────────────────────────────────

interface ToolbarButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "default" | "primary";
}

function ToolbarButton({
  onClick,
  children,
  variant = "default",
}: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150",
        variant === "default" &&
          "border border-border bg-card text-foreground hover:bg-muted hover:border-border/80",
        variant === "primary" &&
          "border border-primary bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm shadow-primary/20",
      )}
    >
      {children}
    </button>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Toolbar({
  graphName,
  onGraphNameChange,
  onSave,
  onLoad,
  onClear,
  onExport,
}: ToolbarProps) {
  return (
    <header className="h-12 shrink-0 flex items-center gap-3 border-b border-border bg-card/80 backdrop-blur-sm px-4">
      {/* Logo / Brand */}
      <div className="flex items-center gap-2 mr-2">
        <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span className="text-sm font-bold text-foreground tracking-tight">
          Valoric
        </span>
      </div>

      {/* Divider */}
      <div className="h-6 w-px bg-border" />

      {/* Graph name */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
          Graph
        </span>
        <input
          type="text"
          value={graphName}
          onChange={(e) => onGraphNameChange(e.target.value)}
          className="bg-transparent border-b border-transparent hover:border-border focus:border-primary text-sm text-foreground outline-none px-1 py-0.5 w-48 transition-colors"
          onKeyDown={(e) => e.stopPropagation()}
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-2">
        <ToolbarButton onClick={onSave} variant="primary">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Save
        </ToolbarButton>

        <ToolbarButton onClick={onLoad}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Load
        </ToolbarButton>

        <ToolbarButton onClick={onClear}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Clear
        </ToolbarButton>

        <ToolbarButton onClick={onExport}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Export JSON
        </ToolbarButton>
      </div>
    </header>
  );
}
