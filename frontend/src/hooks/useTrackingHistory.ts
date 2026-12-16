"use client";

import { useSyncExternalStore } from "react";
import { historyStore, type HistorySnapshot } from "@/lib/storage/history-store";
import type { Prr } from "@/types/tracking";

export interface UseTrackingHistoryResult extends HistorySnapshot {
  add: (prr: Prr) => boolean;
  remove: (prr: string) => void;
  clear: () => void;
  setEnabled: (enabled: boolean) => void;
}

/** React binding for the on-device history store. */
export function useTrackingHistory(): UseTrackingHistoryResult {
  const snapshot = useSyncExternalStore(
    historyStore.subscribe,
    historyStore.getSnapshot,
    historyStore.getServerSnapshot,
  );
  return {
    ...snapshot,
    add: historyStore.add,
    remove: historyStore.remove,
    clear: historyStore.clear,
    setEnabled: historyStore.setEnabled,
  };
}
