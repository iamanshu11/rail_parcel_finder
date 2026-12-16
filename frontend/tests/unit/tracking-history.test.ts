import { describe, expect, it, vi } from "vitest";
import { HISTORY_LIMIT, STORAGE_KEYS } from "@/lib/constants/app";
import {
  addHistoryEntry,
  loadHistory,
  parseHistory,
  removeHistoryEntry,
  saveHistory,
  serializeHistory,
} from "@/lib/storage/tracking-history";
import { getSafeLocalStorage } from "@/lib/browser/safe-storage";
import { historyStore } from "@/lib/storage/history-store";
import type { HistoryEntry, Prr } from "@/types/tracking";

const prr = (value: string) => value as Prr;
const T1 = new Date("2026-12-01T10:00:00.000Z");
const T2 = new Date("2026-12-02T10:00:00.000Z");

describe("history list operations", () => {
  it("adds a valid PRR with its search time", () => {
    expect(addHistoryEntry([], prr("1234567890"), T1)).toEqual([
      { prr: "1234567890", searchedAt: T1.toISOString() },
    ]);
  });

  it("prevents duplicates by moving a repeated PRR to the top with the new time", () => {
    let entries = addHistoryEntry([], prr("1111111111"), T1);
    entries = addHistoryEntry(entries, prr("2222222222"), T1);
    entries = addHistoryEntry(entries, prr("1111111111"), T2);
    expect(entries.map((e) => e.prr)).toEqual(["1111111111", "2222222222"]);
    expect(entries[0].searchedAt).toBe(T2.toISOString());
  });

  it("removes a single entry", () => {
    const entries = [prr("1111111111"), prr("2222222222")].reduce<HistoryEntry[]>(
      (acc, p) => addHistoryEntry(acc, p, T1),
      [],
    );
    expect(removeHistoryEntry(entries, "1111111111").map((e) => e.prr)).toEqual(["2222222222"]);
  });

  it(`enforces the ${HISTORY_LIMIT}-entry limit, dropping the oldest`, () => {
    let entries: HistoryEntry[] = [];
    for (let i = 1; i <= HISTORY_LIMIT + 5; i += 1) {
      entries = addHistoryEntry(entries, prr(String(i).padStart(10, "0")), T1);
    }
    expect(entries).toHaveLength(HISTORY_LIMIT);
    expect(entries[0].prr).toBe(String(HISTORY_LIMIT + 5).padStart(10, "0"));
    expect(entries.some((e) => e.prr === "0000000001")).toBe(false);
  });
});

describe("parsing stored history", () => {
  it("round-trips through serialisation", () => {
    const entries = addHistoryEntry([], prr("1234567890"), T1);
    expect(parseHistory(serializeHistory(entries))).toEqual(entries);
  });

  it("recovers from malformed JSON", () => {
    expect(parseHistory("{not json")).toEqual([]);
  });

  it("recovers from an unexpected shape or version", () => {
    expect(parseHistory(JSON.stringify([1, 2, 3]))).toEqual([]);
    expect(parseHistory(JSON.stringify({ version: 2, entries: [] }))).toEqual([]);
    expect(parseHistory(JSON.stringify({ version: 1, entries: "nope" }))).toEqual([]);
  });

  it("drops invalid, injected and duplicate entries but keeps valid ones", () => {
    const raw = JSON.stringify({
      version: 1,
      entries: [
        { prr: "1234567890", searchedAt: T1.toISOString() },
        { prr: "<img src=x onerror=alert(1)>", searchedAt: T1.toISOString() },
        { prr: "0000000000", searchedAt: T1.toISOString() },
        { prr: "1234567890", searchedAt: T2.toISOString() },
        { prr: "2222222222", searchedAt: "yesterday" },
        { prr: "3333333333", searchedAt: T2.toISOString(), name: "should be ignored" },
        null,
      ],
    });
    expect(parseHistory(raw)).toEqual([
      { prr: "1234567890", searchedAt: T1.toISOString() },
      { prr: "3333333333", searchedAt: T2.toISOString() },
    ]);
  });

  it("stores only the PRR and time, never extra fields", () => {
    const parsed = parseHistory(
      JSON.stringify({ version: 1, entries: [{ prr: "3333333333", searchedAt: T2.toISOString(), phone: "9" }] }),
    );
    expect(Object.keys(parsed[0]).sort()).toEqual(["prr", "searchedAt"]);
  });
});

describe("storage access", () => {
  it("clearing all entries removes the storage key", () => {
    const storage = window.localStorage;
    saveHistory(storage, addHistoryEntry([], prr("1234567890"), T1));
    expect(storage.getItem(STORAGE_KEYS.history)).not.toBeNull();
    saveHistory(storage, []);
    expect(storage.getItem(STORAGE_KEYS.history)).toBeNull();
  });

  it("works when Local Storage is unavailable", () => {
    expect(loadHistory(null)).toEqual([]);
    expect(saveHistory(null, addHistoryEntry([], prr("1234567890"), T1))).toBe(false);
  });

  it("treats a throwing Local Storage as unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(getSafeLocalStorage()).toBeNull();
  });
});

describe("historyStore", () => {
  it("does not record searches until the user turns history on", () => {
    expect(historyStore.add(prr("1234567890"))).toBe(false);
    expect(historyStore.getSnapshot().entries).toEqual([]);

    historyStore.setEnabled(true);
    expect(historyStore.add(prr("1234567890"))).toBe(true);
    expect(historyStore.getSnapshot().entries.map((e) => e.prr)).toEqual(["1234567890"]);
  });

  it("persists to Local Storage and reloads", () => {
    historyStore.setEnabled(true);
    historyStore.add(prr("1234567890"));
    historyStore.resetForTests();
    expect(historyStore.getSnapshot().entries.map((e) => e.prr)).toEqual(["1234567890"]);
    expect(historyStore.getSnapshot().enabled).toBe(true);
  });

  it("removes and clears", () => {
    historyStore.setEnabled(true);
    historyStore.add(prr("1111111111"));
    historyStore.add(prr("2222222222"));
    historyStore.remove("1111111111");
    expect(historyStore.getSnapshot().entries.map((e) => e.prr)).toEqual(["2222222222"]);
    historyStore.clear();
    expect(historyStore.getSnapshot().entries).toEqual([]);
    expect(window.localStorage.getItem(STORAGE_KEYS.history)).toBeNull();
  });

  it("keeps working in memory when Local Storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "QuotaExceededError");
    });
    const snapshot = historyStore.getSnapshot();
    expect(snapshot.persistent).toBe(false);
    historyStore.setEnabled(true);
    expect(historyStore.add(prr("1234567890"))).toBe(true);
    expect(historyStore.getSnapshot().entries).toHaveLength(1);
  });

  it("server snapshot is empty and not ready", () => {
    expect(historyStore.getServerSnapshot()).toMatchObject({ entries: [], ready: false });
  });
});
