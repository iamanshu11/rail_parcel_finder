"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { Navigation } from "@/components/layout/Navigation";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { CloseIcon, MenuIcon } from "@/components/common/Icons";
import type { NavItem } from "@/lib/constants/routes";

/** Disclosure-pattern menu for small screens. Closes on Escape and on navigation. */
export function MobileNavigation({ items }: { items: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState<string | null>(null);
  const pathname = usePathname();
  const panelId = useId();

  // Close the menu after a route change (state update during render is the
  // React-recommended pattern for "reset on prop change").
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
        <span className="sr-only">Menu</span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-surface px-4 pb-4 pt-2 shadow-lg"
      >
        <nav aria-label="Mobile">
          <Navigation items={items} orientation="vertical" onNavigate={() => setOpen(false)} />
        </nav>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="text-sm text-ink-muted">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
