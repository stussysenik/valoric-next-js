"use client";

import { PanelLeft, Clock, Share2, Star, MoreHorizontal } from "lucide-react";
import { useWorkspace, useActions, useActivePage } from "@/lib/notion/store";

export function TopBar() {
  const ws = useWorkspace();
  const actions = useActions();
  const page = useActivePage();

  return (
    <header className="h-11 shrink-0 border-b border-border bg-background flex items-center px-3 gap-2">
      {/* Sidebar toggle (when closed) */}
      {!ws.sidebarOpen && (
        <button
          onClick={() => actions.setSidebar(true)}
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Open sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-0 flex-1">
        {page && (
          <>
            <span className="text-foreground font-medium truncate">
              {page.icon} {page.title || "Untitled"}
            </span>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="History"
        >
          <Clock className="w-3.5 h-3.5" />
        </button>
        <button
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Share"
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
        <button
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Favorite"
        >
          <Star className="w-3.5 h-3.5" />
        </button>
        <button
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="More"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
