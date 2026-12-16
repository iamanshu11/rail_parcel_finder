import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";

/**
 * Original text-and-mark brand. Deliberately unlike any Indian Railways or
 * CRIS emblem: the app must not look like an official railway product.
 */
export function Logo({ locale, name, tagline }: { locale: Locale; name: string; tagline: string }) {
  return (
    <Link href={`/${locale}`} className="group inline-flex items-center gap-2.5 rounded-xl">
      <span
        aria-hidden="true"
        className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-night-3 to-night text-amber shadow-md ring-1 ring-white/10 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
          <path d="M4 8.5 12 13l8-4.5M12 13v7" />
        </svg>
        <span className="absolute bottom-1 left-1.5 right-1.5 h-0.5 rounded-full bg-teal/80" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-extrabold tracking-tight text-ink">{name}</span>
        <span className="text-[11px] font-medium text-ink-muted">{tagline}</span>
      </span>
    </Link>
  );
}
