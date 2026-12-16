"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/constants/routes";
import { localePath } from "@/lib/i18n/config";
import { useI18n } from "@/components/i18n/I18nProvider";

export interface NavigationProps {
  items: readonly NavItem[];
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

export function Navigation({ items, orientation = "horizontal", onNavigate }: NavigationProps) {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const vertical = orientation === "vertical";

  return (
    <ul className={vertical ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      {items.map((item) => {
        const href = localePath(locale, item.href);
        const active = pathname === href;
        return (
          <li key={item.href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={[
                "relative block rounded-full font-medium transition-colors",
                vertical ? "px-4 py-3 text-base" : "px-3.5 py-2 text-sm",
                active ? "bg-accent-soft text-brand" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
              ].join(" ")}
            >
              {t.nav[item.labelKey]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
