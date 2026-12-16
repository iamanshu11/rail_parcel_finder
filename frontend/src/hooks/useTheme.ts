"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  readThemePreference,
  resolveTheme,
  saveThemePreference,
  systemPrefersDark,
} from "@/lib/theme/theme";
import type { ResolvedTheme, ThemePreference } from "@/types/common";

const listeners = new Set<() => void>();
let cachedPreference: ThemePreference | null = null;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getPreference(): ThemePreference {
  if (cachedPreference === null) cachedPreference = readThemePreference();
  return cachedPreference;
}

function setPreferenceInStore(next: ThemePreference): void {
  cachedPreference = next;
  saveThemePreference(next);
  for (const listener of listeners) listener();
}

function subscribeToSystem(listener: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export interface UseThemeResult {
  /** `null` during server rendering and hydration, before the preference is known. */
  preference: ThemePreference | null;
  resolved: ResolvedTheme | null;
  setPreference: (next: ThemePreference) => void;
}

export function useTheme(): UseThemeResult {
  const preference = useSyncExternalStore<ThemePreference | null>(
    subscribe,
    getPreference,
    () => null,
  );
  const prefersDark = useSyncExternalStore(subscribeToSystem, systemPrefersDark, () => false);
  const resolved = preference ? resolveTheme(preference, prefersDark) : null;

  useEffect(() => {
    if (resolved) applyTheme(resolved);
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => setPreferenceInStore(next), []);

  return { preference, resolved, setPreference };
}
