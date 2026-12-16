"use client";

import type { ReactNode, Ref } from "react";
import { Button, buttonClasses } from "@/components/common/Button";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { CheckIcon, CopyIcon, InfoIcon, WarningIcon } from "@/components/common/Icons";
import { ShareButton } from "@/components/tracking/ShareButton";
import { Rich } from "@/components/i18n/Rich";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useClipboard } from "@/hooks/useClipboard";
import type { HandoffResult } from "@/types/tracking";

type StopTone = "done" | "warn" | "info" | "active";

const TONE_STYLES: Record<StopTone, string> = {
  done: "bg-success text-white dark:text-surface",
  warn: "bg-warning text-white dark:text-surface",
  info: "bg-accent text-white dark:text-surface",
  active: "bg-signal text-white dark:text-surface",
};

/** Static class lists so Tailwind can see every delay and direction. */
const STOP_DELAYS = ["[animation-delay:0ms]", "[animation-delay:120ms]", "[animation-delay:240ms]", "[animation-delay:360ms]"];
const BURST = [
  "bg-amber [--dx:-70px] [--dy:-50px] [--rot:200deg]",
  "bg-teal [--dx:60px] [--dy:-60px] [--rot:-160deg]",
  "bg-saffron [--dx:-40px] [--dy:-80px] [--rot:90deg]",
  "bg-accent [--dx:90px] [--dy:-30px] [--rot:240deg]",
  "bg-success [--dx:-95px] [--dy:-20px] [--rot:-120deg]",
  "bg-amber [--dx:30px] [--dy:-90px] [--rot:140deg]",
  "bg-saffron [--dx:75px] [--dy:-75px] [--rot:-220deg]",
  "bg-teal [--dx:-20px] [--dy:-70px] [--rot:300deg]",
];

function Stop({ tone, index, children, last = false }: { tone: StopTone; index: number; children: ReactNode; last?: boolean }) {
  const Icon = tone === "done" ? CheckIcon : tone === "warn" ? WarningIcon : InfoIcon;
  return (
    <li className={`relative flex animate-fade-up gap-3 pb-4 ${STOP_DELAYS[index] ?? ""}`}>
      {!last ? <span aria-hidden="true" className="absolute left-[13px] top-7 bottom-0 w-0.5 bg-line" /> : null}
      <span aria-hidden="true" className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${TONE_STYLES[tone]}`}>
        {tone === "active" ? (
          <>
            <span className="motion-safe-only absolute inset-0 animate-ping rounded-full bg-signal/60" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-current" />
          </>
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </span>
      <div className="min-w-0 flex-1 pt-0.5 text-sm text-ink">{children}</div>
    </li>
  );
}

/**
 * Shown after a valid submission: a short "journey" of what happened (format
 * checked, PRR copied or not, tab opened or blocked) and what the user must
 * do on the official portal. It never shows parcel status: this app does
 * not receive any.
 */
export function HandoffStatus({ result, ref }: { result: HandoffResult; ref?: Ref<HTMLElement> }) {
  const { t } = useI18n();
  const { state: copyState, copy } = useClipboard();
  const copied = result.clipboard === "copied" || copyState === "copied";
  const opened = result.portal === "opened";
  const prrCode = <span className="font-mono font-bold tracking-wider select-all">{result.prr}</span>;

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="handoff-heading"
      className="relative mt-6 animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface-muted p-4 sm:p-5"
    >
      {opened ? (
        <div aria-hidden="true" className="motion-safe-only pointer-events-none absolute right-10 top-8">
          {BURST.map((classes) => (
            <span key={classes} className={`absolute h-2 w-2 animate-burst rounded-sm ${classes}`} />
          ))}
        </div>
      ) : null}

      <h2 id="handoff-heading" className="text-lg font-bold text-ink">
        {t.handoff.heading}
      </h2>

      <ol className="mt-4">
        <Stop tone="done" index={0}>
          {t.handoff.stepChecked}: {prrCode}
        </Stop>
        <Stop tone={copied ? "done" : "info"} index={1}>
          <p>
            <Rich text={copied ? t.handoff.copied : t.handoff.notCopied} slots={{ prr: prrCode }} />
          </p>
          {copyState === "failed" ? (
            <p role="alert" className="mt-1 text-danger">
              {t.handoff.copyFailed}
            </p>
          ) : null}
        </Stop>
        <Stop tone={opened ? "done" : "warn"} index={2}>
          <p className={opened ? undefined : "rounded-lg bg-warning-soft p-2"}>
            <Rich text={opened ? t.handoff.opened : t.handoff.blocked} />
          </p>
        </Stop>
        <Stop tone="active" index={3} last>
          <p className="font-semibold">{t.handoff.yourTurn}</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-ink-muted marker:font-semibold marker:text-ink">
            {t.handoff.instructions.map((step) => (
              <li key={step}>
                <Rich text={step} />
              </li>
            ))}
          </ol>
        </Stop>
      </ol>

      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <OfficialPortalLink srLabel={t.common.opensNewTab} className={`${buttonClasses("primary", "md")} w-full sm:w-auto`} showIcon>
          {t.handoff.openPortal}
        </OfficialPortalLink>
        <Button variant="secondary" onClick={() => void copy(result.prr)} className="w-full sm:w-auto">
          {copyState === "copied" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
          {copyState === "copied" ? t.handoff.copiedButton : t.handoff.copyPrr}
        </Button>
        <ShareButton prr={result.prr} className="w-full sm:w-auto" />
      </div>

      <p className="mt-3 text-xs text-ink-muted">{result.savedToHistory ? t.handoff.saved : t.handoff.notSaved}</p>
    </section>
  );
}
