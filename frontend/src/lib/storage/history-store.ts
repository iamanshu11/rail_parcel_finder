import { STORAGE_KEYS } from "@/lib/constants/app";
import { getSafeLocalStorage } from "@/lib/browser/safe-storage";
import {
  addHistoryEntry,
  loadHistory,
  loadHistoryEnabled,
  removeHistoryEntry,
  saveHistory,
  saveHistoryEnabled,
} from "@/lib/storage/tracking-history";
import type { HistoryEntry, Prr } from "@/types/tracking";

/**
 * A tiny external store over Local Storage, built for React's
 * `useSyncExternalStore`. It keeps one cached snapshot so React sees a stable
 * reference, refreshes it after every write, and listens for `storage` events
 * so other open tabs stay in sync.
 *
 * When Local Storage is unavailable the store still works for the current page
 * view (in memory) and reports `persistent: false` so the UI can say so.
 */
export interface HistorySnapshot {
  entries: readonly HistoryEntry[];
  enabled: boolean;
  persistent: boolean;
  /** False until the first client read; lets the UI avoid a flash of "empty". */
  ready: boolean;
}

const SERVER_SNAPSHOT: HistorySnapshot = Object.freeze({
  entries: Object.freeze([]) as readonly HistoryEntry[],
  enabled: false,
  persistent: false,
  ready: false,
});

let snapshot: HistorySnapshot | null = null;
const listeners = new Set<() => void>();

function readSnapshot(): HistorySnapshot {
  const storage = getSafeLocalStorage();
  return {
    entries: loadHistory(storage),
    enabled: loadHistoryEnabled(storage),
    persistent: storage !== null,
    ready: true,
  };
}

function emit(next: HistorySnapshot): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent): void {
  if (
    event.key === null ||
    event.key === STORAGE_KEYS.history ||
    event.key === STORAGE_KEYS.historyEnabled
  ) {
    emit(readSnapshot());
  }
}

export const historyStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    if (listeners.size === 1 && typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  },

  getSnapshot(): HistorySnapshot {
    if (!snapshot) snapshot = readSnapshot();
    return snapshot;
  },

  getServerSnapshot(): HistorySnapshot {
    return SERVER_SNAPSHOT;
  },

  /** Records a search. Does nothing unless the user has turned history on. */
  add(prr: Prr): boolean {
    const current = historyStore.getSnapshot();
    if (!current.enabled) return false;
    const entries = addHistoryEntry(current.entries, prr);
    saveHistory(getSafeLocalStorage(), entries);
    emit({ ...current, entries });
    return true;
  },

  remove(prr: string): void {
    const current = historyStore.getSnapshot();
    const entries = removeHistoryEntry(current.entries, prr);
    saveHistory(getSafeLocalStorage(), entries);
    emit({ ...current, entries });
  },

  clear(): void {
    const current = historyStore.getSnapshot();
    saveHistory(getSafeLocalStorage(), []);
    emit({ ...current, entries: [] });
  },

  setEnabled(enabled: boolean): void {
    const current = historyStore.getSnapshot();
    saveHistoryEnabled(getSafeLocalStorage(), enabled);
    emit({ ...current, enabled });
  },

  /** Test helper: forget the cached snapshot so the next read hits storage. */
  resetForTests(): void {
    snapshot = null;
  },
};
