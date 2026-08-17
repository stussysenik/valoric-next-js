"use client";

import { useCallback, useState } from "react";
import { Smile, MoreHorizontal, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useActivePage, useActions } from "@/lib/notion/store";
import { Block } from "./Block";
import { EMOJI_LIST } from "@/lib/notion/commands";

export function PageView() {
  const page = useActivePage();
  const actions = useActions();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleTitleChange = useCallback(
    (e: React.FormEvent<HTMLDivElement>) => {
      const text = e.currentTarget.textContent || "";
      if (page) {
        actions.updatePageTitle(page.id, text);
      }
    },
    [actions, page],
  );

  const handleIconSelect = useCallback(
    (emoji: string) => {
      if (page) {
        actions.updatePageIcon(page.id, emoji);
      }
      setShowEmojiPicker(false);
    },
    [actions, page],
  );

  if (!page) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center max-w-md px-6">
          <div className="text-7xl mb-6">📓</div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
            Welcome to Valoric Notes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
            A beautiful Notion-like workspace. Create pages, write with
            block-based editing, organize with nested pages, and find everything
            with search.
          </p>
          <div className="grid grid-cols-3 gap-3 text-left">
            <div className="p-3 rounded-lg border border-border bg-card">
              <div className="text-lg mb-1">📝</div>
              <div className="text-xs font-medium text-foreground">
                Block Editor
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Type / for commands
              </div>
            </div>
            <div className="p-3 rounded-lg border border-border bg-card">
              <div className="text-lg mb-1">📂</div>
              <div className="text-xs font-medium text-foreground">
                Nested Pages
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Organize hierarchically
              </div>
            </div>
            <div className="p-3 rounded-lg border border-border bg-card">
              <div className="text-lg mb-1">🔍</div>
              <div className="text-xs font-medium text-foreground">
                Quick Search
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Press ⌘K to search
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden">
      {/* Page content area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-16 py-12">
          {/* Page icon & title header */}
          <div className="mb-8 relative">
            {/* Icon */}
            <div className="relative inline-block mb-2">
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={cn(
                  "text-6xl rounded-lg p-1 transition-colors hover:bg-muted",
                  !page.icon && "opacity-30",
                )}
              >
                {page.icon || (
                  <Smile className="w-12 h-12 text-muted-foreground" />
                )}
              </button>

              {/* Emoji picker */}
              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 z-40 p-2 rounded-xl border border-border bg-card shadow-xl grid grid-cols-8 gap-1 w-72">
                  {EMOJI_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleIconSelect(emoji)}
                      className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-muted text-lg transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title */}
            <div
              contentEditable
              suppressContentEditableWarning
              onInput={handleTitleChange}
              className="outline-none text-4xl font-bold text-foreground leading-tight empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/30"
              data-placeholder="Untitled"
            >
              {page.title}
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
              <span>
                {page.blocks.length} block{page.blocks.length !== 1 ? "s" : ""}
              </span>
              <span>•</span>
              <span>
                Updated {new Date(page.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Blocks */}
          <div className="space-y-0.5 pb-32">
            {page.blocks.map((block, index) => (
              <Block
                key={block.id}
                block={block}
                index={index}
                pageId={page.id}
              />
            ))}
          </div>

          {/* Add block prompt */}
          <button
            onClick={() => {
              const lastBlock = page.blocks[page.blocks.length - 1];
              if (lastBlock) {
                const newId = actions.addBlockAfter(page.id, lastBlock.id);
                setTimeout(() => {
                  const el = document.querySelector(
                    `[data-block-id="${newId}"]`,
                  ) as HTMLElement;
                  el?.focus();
                }, 10);
              }
            }}
            className="w-full text-left py-2 text-sm text-muted-foreground/50 hover:text-muted-foreground transition-colors mt-2"
          >
            + Add a block
          </button>
        </div>
      </div>
    </div>
  );
}
