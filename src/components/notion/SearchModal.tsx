"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Search, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace, useActions } from "@/lib/notion/store";

export function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const ws = useWorkspace();
  const actions = useActions();

  // Listen for search event from sidebar
  useEffect(() => {
    const handler = () => {
      setIsOpen(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    };
    document.addEventListener("notion-search", handler);
    return () => document.removeEventListener("notion-search", handler);
  }, []);

  // Global keyboard shortcut: Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        if (!isOpen) {
          setTimeout(() => inputRef.current?.focus(), 50);
        }
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen]);

  // Filter pages
  const results = Object.values(ws.pages).filter(
    (page) =>
      page.title.toLowerCase().includes(query.toLowerCase()) ||
      page.blocks.some((b) =>
        b.content.toLowerCase().includes(query.toLowerCase()),
      ),
  );

  // Clamp selection when results shrink (e.g. query change)
  const safeIndex = Math.min(selectedIndex, Math.max(results.length - 1, 0));

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (results[safeIndex]) {
          actions.setActivePage(results[safeIndex].id);
          setIsOpen(false);
          setQuery("");
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, results, selectedIndex, actions]);

  // Close on outside click
  const handleBackdropClick = useCallback(() => {
    setIsOpen(false);
    setQuery("");
  }, []);

  const handleSelect = useCallback(
    (pageId: string) => {
      actions.setActivePage(pageId);
      setIsOpen(false);
      setQuery("");
    },
    [actions],
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages..."
            className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground/50"
          />
          <button
            onClick={() => {
              setIsOpen(false);
              setQuery("");
            }}
            className="p-1 rounded hover:bg-muted text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              {query ? "No pages found" : "Type to search..."}
            </div>
          ) : (
            results.map((page, i) => (
              <button
                key={page.id}
                onClick={() => handleSelect(page.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                  i === safeIndex ? "bg-primary/10" : "hover:bg-muted",
                )}
              >
                <span className="text-lg shrink-0">{page.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground truncate">
                    {page.title || "Untitled"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {page.blocks.find((b) =>
                      b.content.toLowerCase().includes(query.toLowerCase()),
                    )?.content || "No additional text"}
                  </div>
                </div>
                {i === safeIndex && (
                  <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground">
                    ↵
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border">
              ↑↓
            </kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border">
              ↵
            </kbd>
            Open
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border">
              esc
            </kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
