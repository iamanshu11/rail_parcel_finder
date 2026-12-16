"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/constants/routes";

export interface NavigationProps {
  items: readonly NavItem[];
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

export function Navigation({ items, orientation = "horizontal", onNavigate }: NavigationProps) {
  const pathname = usePathname();
  const vertical = orientation === "vertical";

  return (
    <ul className={vertical ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={[
                "block rounded-md font-medium transition-colors",
                vertical ? "px-3 py-3 text-base" : "px-3 py-2 text-sm",
                active ? "bg-accent-soft text-brand" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
              ].join(" ")}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
