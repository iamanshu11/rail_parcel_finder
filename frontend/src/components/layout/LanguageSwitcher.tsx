"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_NAMES, switchLocalePath } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { useI18n } from "@/components/i18n/I18nProvider";

/**
 * EN | हिं switch. Each option is a plain link to the same page in the other
 * language, so it works without JavaScript and keeps the address shareable.
 */
export function LanguageSwitcher() {
  const pathname = usePathname() ?? "/";
  const { locale, t } = useI18n();

  return (
    <nav aria-label={t.language.group}>
      <ul className="inline-flex items-center rounded-full border border-line bg-surface-muted p-0.5 text-sm font-semibold">
        {LOCALES.map((option) => {
          const active = option === locale;
          const name = LOCALE_NAMES[option];
          return (
            <li key={option}>
              <Link
                href={switchLocalePath(pathname, option)}
                hrefLang={option}
                lang={option}
                aria-current={active ? "true" : undefined}
                className={[
                  "inline-flex h-8 min-w-10 items-center justify-center rounded-full px-2.5 transition-all duration-200",
                  active ? "bg-brand text-brand-contrast shadow-sm" : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                {name.short}
                {/* The accessible name starts with the visible code (WCAG 2.5.3 label in name). */}
                <span className="sr-only">
                  {" "}
                  {active ? name.long : format(t.language.switchTo, { language: name.long })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
