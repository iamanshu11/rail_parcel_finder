"use client";

import { useTheme } from "@/hooks/useTheme";
import { THEME_PREFERENCES } from "@/lib/theme/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/common/Icons";
import { useI18n } from "@/components/i18n/I18nProvider";

const ICONS = { system: MonitorIcon, light: SunIcon, dark: MoonIcon } as const;

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const { t } = useI18n();

  return (
    <div role="group" aria-label={t.theme.group} className="inline-flex items-center rounded-full border border-line bg-surface-muted p-0.5">
      {THEME_PREFERENCES.map((option) => {
        const Icon = ICONS[option];
        const active = preference === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            aria-label={t.theme[option]}
            title={t.theme[option]}
            onClick={() => setPreference(option)}
            className={[
              "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200",
              active ? "bg-surface-raised text-ink shadow-sm ring-1 ring-line" : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            <Icon className={`h-4 w-4 transition-transform duration-300 ${active ? "rotate-0 scale-110" : "-rotate-12"}`} />
          </button>
        );
      })}
    </div>
  );
}
