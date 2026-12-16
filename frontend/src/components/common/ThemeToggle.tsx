"use client";

import { useTheme } from "@/hooks/useTheme";
import { THEME_PREFERENCES } from "@/lib/theme/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/common/Icons";
import type { ThemePreference } from "@/types/common";

const LABELS: Record<ThemePreference, string> = {
  system: "Use system theme",
  light: "Use light theme",
  dark: "Use dark theme",
};

const ICONS = { system: MonitorIcon, light: SunIcon, dark: MoonIcon } as const;

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="inline-flex items-center rounded-lg border border-line bg-surface-muted p-0.5"
    >
      {THEME_PREFERENCES.map((option) => {
        const Icon = ICONS[option];
        const active = preference === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            aria-label={LABELS[option]}
            title={LABELS[option]}
            onClick={() => setPreference(option)}
            className={[
              "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
              active ? "bg-surface-raised text-ink shadow-sm" : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
