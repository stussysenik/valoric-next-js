"use client";

import { useEffect, useState } from "react";

const shortcuts = [
  { keys: ["Enter"], desc: "New block" },
  { keys: ["Backspace"], desc: "Delete empty block" },
  { keys: ["/"], desc: "Block type menu" },
  { keys: ["↑", "↓"], desc: "Navigate blocks" },
  { keys: ["⌘", "K"], desc: "Search pages" },
  { keys: ["?"], desc: "Show shortcuts" },
];

export function ShortcutsHelp() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (
          tag !== "INPUT" &&
          tag !== "TEXTAREA" &&
          !(e.target as HTMLElement)?.getAttribute("contenteditable")
        ) {
          e.preventDefault();
          setIsOpen((prev) => !prev);
        }
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">
            Keyboard Shortcuts
          </h3>
        </div>
        <div className="p-3 space-y-1">
          {shortcuts.map((s) => (
            <div
              key={s.desc}
              className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted"
            >
              <span className="text-xs text-muted-foreground">{s.desc}</span>
              <div className="flex items-center gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-muted border border-border text-foreground"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 py-2.5 border-t border-border bg-muted/30">
          <p className="text-[10px] text-muted-foreground text-center">
            Press{" "}
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border">
              ?
            </kbd>{" "}
            to toggle this panel
          </p>
        </div>
      </div>
    </div>
  );
}
