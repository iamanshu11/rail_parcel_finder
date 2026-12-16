import { z } from "zod";
import { HISTORY_LIMIT, STORAGE_KEYS } from "@/lib/constants/app";
import { readItem, removeItem, writeItem } from "@/lib/browser/safe-storage";
import { isValidPrr } from "@/lib/validation/prr.schema";
import type { HistoryEntry, Prr } from "@/types/tracking";

/**
 * On-device PRR history.
 *
 * Stored shape: { version: 1, entries: [{ prr, searchedAt }] } under a
 * versioned key. Only the PRR and the search time are kept: never names,
 * phone numbers, addresses or any parcel details.
 *
 * Everything read back is re-validated. Local Storage can be edited by the
 * user, by extensions, or corrupted, so invalid entries are dropped and an
 * unreadable blob is treated as empty history.
 */

const entrySchema = z.object({
  prr: z.string().refine(isValidPrr),
  searchedAt: z.iso.datetime(),
});

const storedSchema = z.object({
  version: z.literal(1),
  entries: z.array(z.unknown()),
});

export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return [];
  }
  const stored = storedSchema.safeParse(json);
  if (!stored.success) return [];

  const seen = new Set<string>();
  const entries: HistoryEntry[] = [];
  for (const candidate of stored.data.entries) {
    const entry = entrySchema.safeParse(candidate);
    if (!entry.success || seen.has(entry.data.prr)) continue;
    seen.add(entry.data.prr);
    entries.push({ prr: entry.data.prr as Prr, searchedAt: entry.data.searchedAt });
    if (entries.length === HISTORY_LIMIT) break;
  }
  return entries;
}

export function serializeHistory(entries: readonly HistoryEntry[]): string {
  return JSON.stringify({ version: 1, entries });
}

/**
 * Adds or refreshes a PRR. A repeated PRR moves to the top with the new time
 * instead of creating a duplicate. The list is capped at HISTORY_LIMIT.
 */
export function addHistoryEntry(
  entries: readonly HistoryEntry[],
  prr: Prr,
  now: Date = new Date(),
): HistoryEntry[] {
  const rest = entries.filter((entry) => entry.prr !== prr);
  return [{ prr, searchedAt: now.toISOString() }, ...rest].slice(0, HISTORY_LIMIT);
}

export function removeHistoryEntry(entries: readonly HistoryEntry[], prr: string): HistoryEntry[] {
  return entries.filter((entry) => entry.prr !== prr);
}

export function loadHistory(storage: Storage | null): HistoryEntry[] {
  return parseHistory(readItem(storage, STORAGE_KEYS.history));
}

export function saveHistory(storage: Storage | null, entries: readonly HistoryEntry[]): boolean {
  if (entries.length === 0) return removeItem(storage, STORAGE_KEYS.history);
  return writeItem(storage, STORAGE_KEYS.history, serializeHistory(entries));
}

export function loadHistoryEnabled(storage: Storage | null): boolean {
  return readItem(storage, STORAGE_KEYS.historyEnabled) === "true";
}

export function saveHistoryEnabled(storage: Storage | null, enabled: boolean): boolean {
  return writeItem(storage, STORAGE_KEYS.historyEnabled, enabled ? "true" : "false");
}
