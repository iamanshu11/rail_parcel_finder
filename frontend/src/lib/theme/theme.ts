import { STORAGE_KEYS } from "@/lib/constants/app";
import { getSafeLocalStorage, readItem, writeItem } from "@/lib/browser/safe-storage";
import type { ResolvedTheme, ThemePreference } from "@/types/common";

export { THEME_INIT_SCRIPT } from "@/lib/theme/theme-script";

/**
 * Theme handling: light, dark, or follow the system setting.
 *
 * The preference lives in Local Storage (not a cookie): it never needs to
 * reach the server. A small inline script applies the `dark` class before
 * first paint; it carries the per-request CSP nonce, so no arbitrary inline
 * script is allowed.
 * Keep THEME_INIT_SCRIPT free of user data: it must be a constant.
 */
export const THEME_PREFERENCES: readonly ThemePreference[] = ["system", "light", "dark"];

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function readThemePreference(): ThemePreference {
  const stored = readItem(getSafeLocalStorage(), STORAGE_KEYS.theme);
  return isThemePreference(stored) ? stored : "system";
}

export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : false;
}

export function resolveTheme(preference: ThemePreference, prefersDark: boolean): ResolvedTheme {
  if (preference === "system") return prefersDark ? "dark" : "light";
  return preference;
}

export function applyTheme(resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function saveThemePreference(preference: ThemePreference): void {
  writeItem(getSafeLocalStorage(), STORAGE_KEYS.theme, preference);
}
