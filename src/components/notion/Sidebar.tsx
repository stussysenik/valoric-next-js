"use client";

import { useState, useCallback } from "react";
import {
  Plus,
  Search,
  ChevronRight,
  MoreHorizontal,
  Trash2,
  FileText,
  PanelLeftClose,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace, useActions, useChildrenPages } from "@/lib/notion/store";
import type { Page } from "@/lib/notion/types";

// ─── Page Item in Tree ────────────────────────────────────────────────────────

function PageTreeItem({ page, depth = 0 }: { page: Page; depth?: number }) {
  const actions = useActions();
  const ws = useWorkspace();
  const children = useChildrenPages(page.id);
  const [expanded, setExpanded] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const isActive = ws.activePageId === page.id;

  const handleClick = useCallback(() => {
    actions.setActivePage(page.id);
  }, [actions, page.id]);

  const handleAddChild = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const newId = actions.createPage(page.id);
    },
    [actions, page.id],
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (children.length > 0) {
        if (
          !confirm(`Delete "${page.title}" and ${children.length} sub-page(s)?`)
        )
          return;
      }
      actions.deletePage(page.id);
    },
    [actions, page.id, page.title, children.length],
  );

  const hasChildren = children.length > 0;

  return (
    <div>
      <div
        onClick={handleClick}
        className={cn(
          "group flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer transition-colors relative",
          isActive
            ? "bg-primary/10 text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onMouseEnter={() => setShowMenu(true)}
        onMouseLeave={() => setShowMenu(false)}
      >
        {/* Expand/collapse toggle */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="shrink-0 p-0.5 rounded hover:bg-muted-foreground/20 transition-colors"
          >
            <ChevronRight
              className={cn(
                "w-3 h-3 transition-transform",
                expanded && "rotate-90",
              )}
            />
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        {/* Icon */}
        <span className="text-sm shrink-0">{page.icon}</span>

        {/* Title */}
        <span className="text-xs font-medium truncate flex-1">
          {page.title || "Untitled"}
        </span>

        {/* Actions */}
        {showMenu && (
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={handleAddChild}
              className="p-0.5 rounded hover:bg-muted-foreground/20 transition-colors"
              title="Add sub-page"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              onClick={handleDelete}
              className="p-0.5 rounded hover:bg-destructive/20 hover:text-destructive transition-colors"
              title="Delete page"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div>
          {children.map((child) => (
            <PageTreeItem key={child.id} page={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar() {
  const ws = useWorkspace();
  const actions = useActions();
  const rootPages = ws.rootPageIds.map((id) => ws.pages[id]).filter(Boolean);

  const handleNewPage = useCallback(() => {
    actions.createPage(null);
  }, [actions]);

  if (!ws.sidebarOpen) return null;

  return (
    <aside className="w-60 shrink-0 border-r border-border bg-card/50 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">📓</span>
          <span className="text-xs font-semibold text-foreground">
            Valoric Notes
          </span>
        </div>
        <button
          onClick={() => actions.setSidebar(false)}
          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Close sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Quick actions */}
      <div className="px-2 py-2 space-y-0.5">
        <button
          onClick={() => {
            const evt = new CustomEvent("notion-search");
            document.dispatchEvent(evt);
          }}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
          <kbd className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Pages section */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <div className="flex items-center justify-between px-2 py-1.5">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            Pages
          </span>
          <button
            onClick={handleNewPage}
            className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="New page"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-0.5">
          {rootPages.map((page) => (
            <PageTreeItem key={page.id} page={page} />
          ))}
        </div>

        {rootPages.length === 0 && (
          <div className="px-2 py-8 text-center">
            <FileText className="w-8 h-8 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-xs text-muted-foreground">No pages yet</p>
            <button
              onClick={handleNewPage}
              className="mt-2 text-xs text-primary hover:underline"
            >
              Create your first page
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-border">
        <button
          onClick={handleNewPage}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New page</span>
        </button>
      </div>
    </aside>
  );
}
