"use client";

import { useEffect, useRef, useState } from "react";
import { useSlashMenuStore } from "@/lib/notion/menu-store";
import { useActions } from "@/lib/notion/store";
import { SLASH_COMMANDS } from "@/lib/notion/commands";
import { cn } from "@/lib/utils";

export function SlashMenu() {
  const { isOpen, pageId, blockId, position, close } = useSlashMenuStore();
  const actions = useActions();
  const [filter, setFilter] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = SLASH_COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(filter.toLowerCase()) ||
      cmd.type.toLowerCase().includes(filter.toLowerCase()),
  );

  // Clamp selection when filtered list shrinks
  const safeIndex = Math.min(selectedIndex, Math.max(filtered.length - 1, 0));

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, close]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[safeIndex] && pageId && blockId) {
          actions.updateBlockType(pageId, blockId, filtered[safeIndex].type);
          close();
        }
      } else if (e.key === "Escape") {
        close();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, filtered, selectedIndex, pageId, blockId, actions, close]);

  if (!isOpen || !pageId || !blockId) return null;

  const handleSelect = (type: string) => {
    actions.updateBlockType(pageId, blockId, type);
    close();
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-72 max-h-80 overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40"
      style={{ left: position.x, top: position.y }}
    >
      {/* Filter input */}
      <div className="p-2 border-b border-border">
        <input
          ref={inputRef}
          type="text"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setSelectedIndex(0);
          }}
          placeholder="Filter blocks..."
          className="w-full px-2 py-1.5 text-xs bg-muted rounded-md outline-none text-foreground placeholder:text-muted-foreground/50"
        />
      </div>

      {/* Command list */}
      <div className="overflow-y-auto max-h-64 p-1">
        {filtered.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-muted-foreground">
            No matching blocks
          </div>
        ) : (
          filtered.map((cmd, i) => (
            <button
              key={cmd.type}
              onClick={() => handleSelect(cmd.type)}
              className={cn(
                "w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors",
                i === safeIndex
                  ? "bg-primary/10 text-foreground"
                  : "text-foreground hover:bg-muted",
              )}
            >
              <span className="w-8 h-8 flex items-center justify-center rounded-md bg-muted text-sm shrink-0">
                {cmd.icon}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-medium truncate">{cmd.label}</div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {cmd.description}
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer hint */}
      <div className="px-3 py-1.5 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <kbd className="px-1 py-0.5 rounded bg-muted border border-border">
            ↑↓
          </kbd>
          <span>Navigate</span>
          <kbd className="px-1 py-0.5 rounded bg-muted border border-border ml-auto">
            ↵
          </kbd>
          <span>Select</span>
          <kbd className="px-1 py-0.5 rounded bg-muted border border-border ml-auto">
            esc
          </kbd>
          <span>Close</span>
        </div>
      </div>
    </div>
  );
}
