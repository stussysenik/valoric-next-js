"use client";

import { useSyncExternalStore, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Block, BlockType, Page, Workspace } from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = "notion-clone-workspace";

function createBlock(type: BlockType = "paragraph", content = ""): Block {
  return {
    id: uuidv4(),
    type,
    content,
    checked: type === "todo" ? false : undefined,
    open: type === "toggle" ? true : undefined,
    children: type === "toggle" ? [createBlock("paragraph", "")] : undefined,
    language: type === "code" ? "javascript" : undefined,
  };
}

function createPage(
  title = "Untitled",
  parentId: string | null = null,
  icon = "📄",
): Page {
  const now = Date.now();
  return {
    id: uuidv4(),
    title,
    icon,
    blocks: [createBlock("paragraph", "")],
    parentId,
    createdAt: now,
    updatedAt: now,
  };
}

function getDefaultWorkspace(): Workspace {
  const welcomePage = createPage("Welcome", null, "👋");
  welcomePage.blocks = [
    createBlock("heading1", "Welcome to Valoric Notes"),
    createBlock(
      "paragraph",
      "This is your personal workspace. Start typing to create content.",
    ),
    createBlock("divider", ""),
    createBlock("heading2", "Getting Started"),
    createBlock(
      "todo",
      "Create your first page using the + button in the sidebar",
    ),
    createBlock("todo", "Try typing / to change block types"),
    createBlock("todo", "Use drag handles to reorder blocks"),
    createBlock("todo", "Press Cmd+K to search pages"),
    createBlock("divider", ""),
    createBlock(
      "callout",
      "💡 Tip: This is a Notion-like editor built with Next.js. All data is stored locally in your browser.",
    ),
    createBlock(
      "quote",
      "The best way to predict the future is to create it. — Peter Drucker",
    ),
    createBlock("code", 'console.log("Hello, Valoric!")'),
  ];
  const quickNotes = createPage("Quick Notes", null, "📝");
  quickNotes.blocks = [
    createBlock("heading1", "Quick Notes"),
    createBlock("paragraph", "Jot down quick thoughts here..."),
  ];

  return {
    pages: {
      [welcomePage.id]: welcomePage,
      [quickNotes.id]: quickNotes,
    },
    rootPageIds: [welcomePage.id, quickNotes.id],
    activePageId: welcomePage.id,
    sidebarOpen: true,
  };
}

function loadWorkspace(): Workspace {
  if (typeof window === "undefined") return getDefaultWorkspace();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultWorkspace();
    const parsed = JSON.parse(raw) as Workspace;
    // Validate structure
    if (!parsed.pages || !parsed.rootPageIds) return getDefaultWorkspace();
    return parsed;
  } catch {
    return getDefaultWorkspace();
  }
}

function saveWorkspace(ws: Workspace) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ws));
  } catch {
    // Storage full or unavailable
  }
}

// ─── Store (External Store Pattern) ───────────────────────────────────────────

type Listener = () => void;

let workspace: Workspace = getDefaultWorkspace();
const listeners: Set<Listener> = new Set();
let initialized = false;

function init() {
  if (initialized) return;
  initialized = true;
  workspace = loadWorkspace();
}

function getSnapshot(): Workspace {
  init();
  return workspace;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitChange() {
  saveWorkspace(workspace);
  listeners.forEach((l) => l());
}

function update(mutator: (ws: Workspace) => Workspace) {
  workspace = mutator(workspace);
  emitChange();
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export const actions = {
  // Page actions
  createPage(parentId: string | null = null) {
    const page = createPage("Untitled", parentId);
    update((ws) => ({
      ...ws,
      pages: { ...ws.pages, [page.id]: page },
      rootPageIds:
        parentId === null ? [...ws.rootPageIds, page.id] : ws.rootPageIds,
      activePageId: page.id,
    }));
    return page.id;
  },

  deletePage(pageId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;

      // Collect all descendant page IDs
      const toDelete = new Set<string>();
      const collect = (id: string) => {
        toDelete.add(id);
        Object.values(ws.pages).forEach((p) => {
          if (p.parentId === id) collect(p.id);
        });
      };
      collect(pageId);

      const newPages = { ...ws.pages };
      toDelete.forEach((id) => delete newPages[id]);

      const newRootIds = ws.rootPageIds.filter((id) => !toDelete.has(id));
      const newActiveId = toDelete.has(ws.activePageId!)
        ? newRootIds[0] || null
        : ws.activePageId;

      return {
        ...ws,
        pages: newPages,
        rootPageIds: newRootIds,
        activePageId: newActiveId,
      };
    });
  },

  updatePageTitle(pageId: string, title: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, title, updatedAt: Date.now() },
        },
      };
    });
  },

  updatePageIcon(pageId: string, icon: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, icon, updatedAt: Date.now() },
        },
      };
    });
  },

  setActivePage(pageId: string) {
    update((ws) => ({ ...ws, activePageId: pageId }));
  },

  toggleSidebar() {
    update((ws) => ({ ...ws, sidebarOpen: !ws.sidebarOpen }));
  },

  setSidebar(open: boolean) {
    update((ws) => ({ ...ws, sidebarOpen: open }));
  },

  // Block actions
  updateBlockContent(pageId: string, blockId: string, content: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: {
            ...page,
            updatedAt: Date.now(),
            blocks: page.blocks.map((b) =>
              b.id === blockId ? { ...b, content } : b,
            ),
          },
        },
      };
    });
  },

  updateBlockType(pageId: string, blockId: string, type: BlockType) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: {
            ...page,
            updatedAt: Date.now(),
            blocks: page.blocks.map((b) => {
              if (b.id !== blockId) return b;
              const newBlock = createBlock(type, b.content);
              newBlock.id = b.id;
              return newBlock;
            }),
          },
        },
      };
    });
  },

  toggleBlockChecked(pageId: string, blockId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: {
            ...page,
            updatedAt: Date.now(),
            blocks: page.blocks.map((b) =>
              b.id === blockId ? { ...b, checked: !b.checked } : b,
            ),
          },
        },
      };
    });
  },

  toggleBlockOpen(pageId: string, blockId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: {
            ...page,
            updatedAt: Date.now(),
            blocks: page.blocks.map((b) =>
              b.id === blockId ? { ...b, open: !b.open } : b,
            ),
          },
        },
      };
    });
  },

  addBlockAfter(
    pageId: string,
    afterBlockId: string,
    type: BlockType = "paragraph",
  ) {
    let newBlockId = "";
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      const idx = page.blocks.findIndex((b) => b.id === afterBlockId);
      const newBlock = createBlock(type);
      newBlockId = newBlock.id;
      const newBlocks = [...page.blocks];
      newBlocks.splice(idx + 1, 0, newBlock);
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, updatedAt: Date.now(), blocks: newBlocks },
        },
      };
    });
    return newBlockId;
  },

  deleteBlock(pageId: string, blockId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page || page.blocks.length <= 1) return ws;
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: {
            ...page,
            updatedAt: Date.now(),
            blocks: page.blocks.filter((b) => b.id !== blockId),
          },
        },
      };
    });
  },

  moveBlockUp(pageId: string, blockId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      const idx = page.blocks.findIndex((b) => b.id === blockId);
      if (idx <= 0) return ws;
      const newBlocks = [...page.blocks];
      [newBlocks[idx - 1], newBlocks[idx]] = [
        newBlocks[idx],
        newBlocks[idx - 1],
      ];
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, updatedAt: Date.now(), blocks: newBlocks },
        },
      };
    });
  },

  moveBlockDown(pageId: string, blockId: string) {
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      const idx = page.blocks.findIndex((b) => b.id === blockId);
      if (idx < 0 || idx >= page.blocks.length - 1) return ws;
      const newBlocks = [...page.blocks];
      [newBlocks[idx], newBlocks[idx + 1]] = [
        newBlocks[idx + 1],
        newBlocks[idx],
      ];
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, updatedAt: Date.now(), blocks: newBlocks },
        },
      };
    });
  },

  duplicateBlock(pageId: string, blockId: string) {
    let newBlockId = "";
    update((ws) => {
      const page = ws.pages[pageId];
      if (!page) return ws;
      const idx = page.blocks.findIndex((b) => b.id === blockId);
      if (idx < 0) return ws;
      const original = page.blocks[idx];
      const duplicate: Block = {
        ...original,
        id: uuidv4(),
        children: original.children
          ? original.children.map((c) => ({ ...c, id: uuidv4() }))
          : undefined,
      };
      newBlockId = duplicate.id;
      const newBlocks = [...page.blocks];
      newBlocks.splice(idx + 1, 0, duplicate);
      return {
        ...ws,
        pages: {
          ...ws.pages,
          [pageId]: { ...page, updatedAt: Date.now(), blocks: newBlocks },
        },
      };
    });
    return newBlockId;
  },

  // Reset to defaults
  resetWorkspace() {
    const def = getDefaultWorkspace();
    update(() => def);
  },
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

function getServerSnapshot(): Workspace {
  return getDefaultWorkspace();
}

export function useWorkspace(): Workspace {
  init();
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useActivePage(): Page | null {
  const ws = useWorkspace();
  return ws.activePageId ? (ws.pages[ws.activePageId] ?? null) : null;
}

export function usePage(pageId: string | null): Page | null {
  const ws = useWorkspace();
  return pageId ? (ws.pages[pageId] ?? null) : null;
}

export function useIsActivePage(pageId: string): boolean {
  const ws = useWorkspace();
  return ws.activePageId === pageId;
}

export function useChildrenPages(parentId: string): Page[] {
  const ws = useWorkspace();
  return Object.values(ws.pages).filter((p) => p.parentId === parentId);
}

export function useActions() {
  return actions;
}
