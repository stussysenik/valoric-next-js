"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { GripVertical, Plus, Trash2, ChevronRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useActions, useActivePage } from "@/lib/notion/store";
import { useSlashMenuStore } from "@/lib/notion/menu-store";
import type { Block as BlockType } from "@/lib/notion/types";
import { getSlashCommand } from "@/lib/notion/commands";

// ─── Block Renderer ───────────────────────────────────────────────────────────

export function Block({
  block,
  index,
  pageId,
}: {
  block: BlockType;
  index: number;
  pageId: string;
}) {
  const actions = useActions();
  const page = useActivePage();
  const contentRef = useRef<HTMLDivElement>(null);
  const [showActions, setShowActions] = useState(false);
  const [focused, setFocused] = useState(false);
  const { open: openSlashMenu } = useSlashMenuStore();

  const isActivePage = page?.id === pageId;

  // Set initial content on mount (for SSR hydration)
  useEffect(() => {
    if (
      contentRef.current &&
      contentRef.current.textContent !== block.content
    ) {
      contentRef.current.textContent = block.content;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleInput = useCallback(
    (e: React.FormEvent<HTMLDivElement>) => {
      const text = e.currentTarget.textContent || "";

      // Check for slash command trigger
      if (text === "/") {
        // Clear the "/" from the DOM immediately
        e.currentTarget.textContent = "";
        const rect = e.currentTarget.getBoundingClientRect();
        openSlashMenu({
          pageId,
          blockId: block.id,
          position: { x: rect.left, y: rect.bottom + 4 },
        });
        actions.updateBlockContent(pageId, block.id, "");
        return;
      }

      actions.updateBlockContent(pageId, block.id, text);
    },
    [actions, pageId, block.id, openSlashMenu],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      // Enter: create new block
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const newId = actions.addBlockAfter(pageId, block.id);
        // Focus new block after render
        setTimeout(() => {
          const el = document.querySelector(
            `[data-block-id="${newId}"]`,
          ) as HTMLElement;
          el?.focus();
        }, 10);
      }

      // Backspace on empty: delete block
      if (
        e.key === "Backspace" &&
        !block.content &&
        page &&
        page.blocks.length > 1
      ) {
        e.preventDefault();
        const prevBlock = page.blocks[index - 1];
        actions.deleteBlock(pageId, block.id);
        if (prevBlock) {
          setTimeout(() => {
            const el = document.querySelector(
              `[data-block-id="${prevBlock.id}"]`,
            ) as HTMLElement;
            if (el) {
              el.focus();
              // Move cursor to end
              const range = document.createRange();
              const sel = window.getSelection();
              range.selectNodeContents(el);
              range.collapse(false);
              sel?.removeAllRanges();
              sel?.addRange(range);
            }
          }, 10);
        }
      }

      // Arrow up: focus previous block
      if (e.key === "ArrowUp") {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          if (range.startOffset === 0 && contentRef.current) {
            e.preventDefault();
            const prevBlock = page?.blocks[index - 1];
            if (prevBlock) {
              const el = document.querySelector(
                `[data-block-id="${prevBlock.id}"]`,
              ) as HTMLElement;
              if (el) {
                el.focus();
                const r = document.createRange();
                const s = window.getSelection();
                r.selectNodeContents(el);
                r.collapse(false);
                s?.removeAllRanges();
                s?.addRange(r);
              }
            }
          }
        }
      }

      // Arrow down: focus next block
      if (e.key === "ArrowDown") {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          if (
            range.startOffset >= (contentRef.current?.textContent?.length ?? 0)
          ) {
            e.preventDefault();
            const nextBlock = page?.blocks[index + 1];
            if (nextBlock) {
              const el = document.querySelector(
                `[data-block-id="${nextBlock.id}"]`,
              ) as HTMLElement;
              el?.focus();
            }
          }
        }
      }
    },
    [actions, pageId, block.id, block.content, page, index],
  );

  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback(() => {
    // Delay to allow slash menu clicks
    setTimeout(() => setFocused(false), 200);
  }, []);

  const handleAddBlock = useCallback(() => {
    const newId = actions.addBlockAfter(pageId, block.id);
    setTimeout(() => {
      const el = document.querySelector(
        `[data-block-id="${newId}"]`,
      ) as HTMLElement;
      el?.focus();
    }, 10);
  }, [actions, pageId, block.id]);

  const handleDeleteBlock = useCallback(() => {
    if (page && page.blocks.length > 1) {
      const prevBlock = page.blocks[index - 1];
      actions.deleteBlock(pageId, block.id);
      if (prevBlock) {
        setTimeout(() => {
          const el = document.querySelector(
            `[data-block-id="${prevBlock.id}"]`,
          ) as HTMLElement;
          el?.focus();
        }, 10);
      }
    }
  }, [actions, pageId, block.id, page, index]);

  const handleDuplicateBlock = useCallback(() => {
    const newId = actions.duplicateBlock(pageId, block.id);
    setTimeout(() => {
      const el = document.querySelector(
        `[data-block-id="${newId}"]`,
      ) as HTMLElement;
      el?.focus();
    }, 10);
  }, [actions, pageId, block.id]);

  const handleMoveUp = useCallback(() => {
    actions.moveBlockUp(pageId, block.id);
  }, [actions, pageId, block.id]);

  const handleMoveDown = useCallback(() => {
    actions.moveBlockDown(pageId, block.id);
  }, [actions, pageId, block.id]);

  // ─── Render by block type ──────────────────────────────────────────────────

  const renderContent = () => {
    const cmd = getSlashCommand(block.type);

    switch (block.type) {
      case "heading1":
        return (
          <div
            ref={contentRef}
            data-block-id={block.id}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="outline-none text-[1.875rem] font-bold leading-tight text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
            data-placeholder="Heading 1"
          />
        );

      case "heading2":
        return (
          <div
            ref={contentRef}
            data-block-id={block.id}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="outline-none text-[1.5rem] font-semibold leading-tight text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
            data-placeholder="Heading 2"
          />
        );

      case "heading3":
        return (
          <div
            ref={contentRef}
            data-block-id={block.id}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="outline-none text-[1.25rem] font-semibold leading-tight text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
            data-placeholder="Heading 3"
          />
        );

      case "bullet_list":
        return (
          <div className="flex items-start gap-2">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground shrink-0" />
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none flex-1 text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="List item"
            />
          </div>
        );

      case "numbered_list":
        return (
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground text-sm mt-0.5 shrink-0 w-4 text-right">
              {index + 1}.
            </span>
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none flex-1 text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="List item"
            />
          </div>
        );

      case "todo":
        return (
          <div className="flex items-start gap-2">
            <button
              onClick={() => actions.toggleBlockChecked(pageId, block.id)}
              className={cn(
                "mt-1 w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-colors",
                block.checked
                  ? "bg-primary border-primary"
                  : "border-muted-foreground/50 hover:border-primary",
              )}
            >
              {block.checked && (
                <Check className="w-3 h-3 text-primary-foreground" />
              )}
            </button>
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className={cn(
                "outline-none flex-1 text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40",
                block.checked && "line-through text-muted-foreground",
              )}
              data-placeholder="To-do"
            />
          </div>
        );

      case "toggle":
        return (
          <div>
            <div className="flex items-start gap-1">
              <button
                onClick={() => actions.toggleBlockOpen(pageId, block.id)}
                className="mt-1 shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronRight
                  className={cn(
                    "w-4 h-4 transition-transform",
                    block.open && "rotate-90",
                  )}
                />
              </button>
              <div
                ref={contentRef}
                data-block-id={block.id}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className="outline-none flex-1 text-foreground min-h-[1.5em] font-medium empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
                data-placeholder="Toggle"
              />
            </div>
            {block.open && block.children && (
              <div className="ml-6 mt-1 space-y-1 border-l-2 border-border pl-3">
                {block.children.map((child) => (
                  <div
                    key={child.id}
                    contentEditable
                    suppressContentEditableWarning
                    className="outline-none text-sm text-foreground min-h-[1.5em]"
                  >
                    {child.content}
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "code":
        return (
          <div className="rounded-lg bg-muted border border-border overflow-hidden">
            <div className="flex items-center justify-between px-3 py-1.5 bg-muted/80 border-b border-border">
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {block.language ?? "code"}
              </span>
            </div>
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none p-3 text-sm font-mono text-foreground min-h-[2em] whitespace-pre-wrap empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="// Write code here..."
            />
          </div>
        );

      case "quote":
        return (
          <div className="border-l-3 border-foreground pl-4">
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none text-foreground italic min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="Quote"
            />
          </div>
        );

      case "callout":
        return (
          <div className="flex gap-3 rounded-lg bg-primary/5 border border-primary/10 p-4">
            <span className="text-lg shrink-0">💡</span>
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none flex-1 text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="Callout"
            />
          </div>
        );

      case "divider":
        return <hr className="border-border my-2" />;

      case "image":
        return (
          <div className="rounded-lg border border-border bg-muted/30 p-8 text-center">
            <div className="text-4xl mb-2">🖼</div>
            <div
              ref={contentRef}
              data-block-id={block.id}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="outline-none text-sm text-muted-foreground empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
              data-placeholder="Paste image URL..."
            />
          </div>
        );

      default: // paragraph
        return (
          <div
            ref={contentRef}
            data-block-id={block.id}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="outline-none text-foreground min-h-[1.5em] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40"
            data-placeholder="Type '/' for commands..."
          />
        );
    }
  };

  if (block.type === "divider") {
    return (
      <div
        className="group relative py-1"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {renderContent()}
        {showActions && isActivePage && (
          <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            <button
              onClick={handleAddBlock}
              className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Add block below"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDeleteBlock}
              className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition-colors"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Action buttons (left gutter) */}
      {showActions && isActivePage && (
        <div className="absolute -left-16 top-1 flex items-center gap-0.5">
          <button
            onClick={handleAddBlock}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Add block below"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Block content */}
      <div className="py-0.5">{renderContent()}</div>

      {/* Context menu (right side on hover) */}
      {showActions && isActivePage && (
        <div className="absolute -right-20 top-1 flex items-center gap-0.5">
          <button
            onClick={handleMoveUp}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-[10px]"
            title="Move up"
          >
            ↑
          </button>
          <button
            onClick={handleMoveDown}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-[10px]"
            title="Move down"
          >
            ↓
          </button>
          <button
            onClick={handleDuplicateBlock}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-[10px]"
            title="Duplicate"
          >
            ⧉
          </button>
          <button
            onClick={handleDeleteBlock}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
