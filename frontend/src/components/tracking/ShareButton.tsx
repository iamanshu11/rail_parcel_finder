"use client";

import { useEffect, useRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/common/Button";
import { ShareIcon } from "@/components/common/Icons";
import { useI18n } from "@/components/i18n/I18nProvider";
import { format } from "@/lib/i18n/format";
import { buildSharePayload, sharePrr, type ShareResult } from "@/lib/share/share-prr";

export interface ShareButtonProps {
  prr: string;
  /** "full" shows the word Share; "icon" is a compact icon button with an accessible name. */
  display?: "full" | "icon";
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Shares the PRR and tracking steps through the device share sheet, or copies
 * the message where sharing isn't supported. Shows a short status message,
 * announced politely to screen readers.
 */
export function ShareButton({ prr, display = "full", variant = "secondary", size = "md", className = "" }: ShareButtonProps) {
  const { t } = useI18n();
  const [result, setResult] = useState<ShareResult | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function handleShare() {
    const outcome = await sharePrr(buildSharePayload(prr, t.share));
    setResult(outcome === "cancelled" ? null : outcome);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(null), 4000);
  }

  const message = result === "shared" ? t.share.shared : result === "copied" ? t.share.copied : result === "failed" ? t.share.failed : "";
  const label = format(t.share.buttonFor, { prr });

  return (
    <span className="relative inline-flex">
      <Button
        variant={variant}
        size={size}
        onClick={() => void handleShare()}
        aria-label={display === "icon" ? label : undefined}
        title={display === "icon" ? label : undefined}
        className={`${display === "icon" ? "w-9 px-0" : ""} ${className}`}
      >
        <ShareIcon className="h-4 w-4" />
        {display === "full" ? t.share.button : null}
      </Button>
      <span
        role="status"
        aria-live="polite"
        className={`pointer-events-none absolute right-0 top-full z-10 mt-2 w-max max-w-64 rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-surface shadow-lg transition-opacity ${message ? "opacity-100" : "opacity-0"}`}
      >
        {message}
      </span>
    </span>
  );
}
