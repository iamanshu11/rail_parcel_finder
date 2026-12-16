"use client";

import type { Ref } from "react";
import { Button, buttonClasses } from "@/components/common/Button";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { CheckIcon, CopyIcon, InfoIcon, WarningIcon } from "@/components/common/Icons";
import { useClipboard } from "@/hooks/useClipboard";
import type { HandoffResult } from "@/types/tracking";

/**
 * Shown after a valid submission. Explains what happened (tab opened or
 * blocked, PRR copied or not) and what the user must do on the official
 * portal. It never shows parcel status: this app does not receive any.
 */
export function HandoffStatus({ result, ref }: { result: HandoffResult; ref?: Ref<HTMLElement> }) {
    const { state: copyState, copy } = useClipboard();
    const copied = result.clipboard === "copied" || copyState === "copied";

    return (
      <section
        ref={ref}
        tabIndex={-1}
        className="mt-6 rounded-xl border border-line bg-surface-muted p-4 sm:p-5"
        aria-labelledby="handoff-heading"
      >
        <h2 id="handoff-heading" className="text-base font-semibold text-ink">
          Continue on the official portal
        </h2>

        <div className="mt-3 space-y-2 text-sm">
          {result.portal === "opened" ? (
            <p className="flex gap-2 text-ink">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>The official Indian Railways parcel portal opened in a new tab.</span>
            </p>
          ) : (
            <p className="flex gap-2 rounded-lg bg-warning-soft p-3 text-ink">
              <WarningIcon className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <span>
                Your browser blocked the new tab. Use the <strong>Open official portal</strong> button below.
              </span>
            </p>
          )}

          {copied ? (
            <p className="flex gap-2 text-ink">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>
                PRR <span className="font-mono font-semibold">{result.prr}</span> copied to your clipboard.
              </span>
            </p>
          ) : (
            <p className="flex gap-2 text-ink">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                We couldn’t copy automatically. Your PRR is{" "}
                <span className="font-mono font-semibold select-all">{result.prr}</span>. Use{" "}
                <strong>Copy PRR</strong> or type it in.
              </span>
            </p>
          )}
          {copyState === "failed" ? (
            <p role="alert" className="text-sm text-danger">Copy failed. Please select the number and copy it manually.</p>
          ) : null}
        </div>

        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-ink-muted marker:font-semibold marker:text-ink">
          <li>On the official portal, paste your PRR into the PRR number field.</li>
          <li>Answer the portal’s security question (CAPTCHA).</li>
          <li>Select <span className="font-medium text-ink">Track Now</span> to see the status the railway provides.</li>
        </ol>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <OfficialPortalLink className={`${buttonClasses("primary", "md")} w-full sm:w-auto`} showIcon>
            Open official portal
          </OfficialPortalLink>
          <Button variant="secondary" onClick={() => void copy(result.prr)} className="w-full sm:w-auto">
            {copyState === "copied" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
            {copyState === "copied" ? "Copied" : "Copy PRR"}
          </Button>
        </div>

        <p className="mt-3 text-xs text-ink-muted">
          {result.savedToHistory
            ? "Saved to your on-device history."
            : "Not saved to history. Turn on “Remember my searches” to keep it on this device."}
        </p>
      </section>
    );
}
