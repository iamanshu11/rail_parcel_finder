import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

/**
 * Original text-and-mark brand. Deliberately unlike any Indian Railways or
 * CRIS emblem: the app must not look like an official railway product.
 */
export function Logo() {
  return (
    <Link href={ROUTES.home} className="group inline-flex items-center gap-2.5 rounded-md">
      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-brand-contrast"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
          <path d="M4 8.5 12 13l8-4.5M12 13v7" />
        </svg>
        <span className="absolute -bottom-1 left-1.5 right-1.5 h-0.5 rounded-full bg-current opacity-60" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-bold tracking-tight text-ink">{siteConfig.shortName}</span>
        <span className="text-[11px] font-medium text-ink-muted">Indian Railways PRR · Independent</span>
      </span>
    </Link>
  );
}
