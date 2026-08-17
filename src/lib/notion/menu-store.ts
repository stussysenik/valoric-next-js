"use client";

import { useSyncExternalStore, useCallback } from "react";

export interface SlashMenuState {
  isOpen: boolean;
  pageId: string | null;
  blockId: string | null;
  position: { x: number; y: number };
}

const defaultState: SlashMenuState = {
  isOpen: false,
  pageId: null,
  blockId: null,
  position: { x: 0, y: 0 },
};

let state: SlashMenuState = defaultState;
const listeners: Set<() => void> = new Set();

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return defaultState;
}

export function useSlashMenuStore() {
  const menu = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const open = useCallback(
    (payload: {
      pageId: string;
      blockId: string;
      position: { x: number; y: number };
    }) => {
      state = { isOpen: true, ...payload };
      emitChange();
    },
    [],
  );

  const close = useCallback(() => {
    state = defaultState;
    emitChange();
  }, []);

  return { ...menu, open, close };
}
