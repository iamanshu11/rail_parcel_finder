"use client";

import { MASK_FROM_ANALYTICS } from "@/lib/analytics/clarity";
import { useRef, useState } from "react";
import { TrackingForm } from "@/components/tracking/TrackingForm";
import { HandoffStatus } from "@/components/tracking/HandoffStatus";
import { SearchHistory } from "@/components/history/SearchHistory";
import { ScanReceiptDialog } from "@/components/scan/ScanReceiptDialog";
import { InfoIcon } from "@/components/common/Icons";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useTrackingHistory } from "@/hooks/useTrackingHistory";
import { format } from "@/lib/i18n/format";
import { browserHandoffDependencies, startOfficialHandoff } from "@/lib/tracking/handoff";
import type { UiDictionary } from "@/lib/i18n/dictionaries";
import type { HandoffResult } from "@/types/tracking";

function announce(result: HandoffResult, t: UiDictionary["handoff"]): string {
  const portal = result.portal === "opened" ? t.announceOpened : t.announceBlocked;
  const clipboard = result.clipboard === "copied" ? format(t.announceCopied, { prr: result.prr }) : t.announceNotCopied;
  return `${portal} ${clipboard}`;
}

/**
 * Client island that owns the tracking form, receipt scanner, hand-off result
 * and history. All business logic lives in lib/ (validation, hand-off,
 * storage, OCR); this component only wires it to the UI.
 */
export function TrackingWorkspace() {
  const { t } = useI18n();
  const history = useTrackingHistory();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<HandoffResult | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [scanning, setScanning] = useState(false);
  const statusRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function runHandoff(prr: string) {
    // Called directly from a click/submit handler so the browser treats the
    // new tab and the clipboard write as user-initiated.
    const outcome = await startOfficialHandoff(prr, browserHandoffDependencies(history.add));
    if (!outcome.ok) return;
    setResult(outcome.result);
    setAnnouncement(announce(outcome.result, t.handoff));
    if (outcome.result.portal === "blocked") {
      // Bring the fallback button into view when the new tab was blocked.
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }

  function updateValue(next: string) {
    setValue(next);
    if (result && next !== result.prr) setResult(null);
  }

  return (
    // Masked in analytics recordings: the form, hand-off steps and history all show PRRs.
    <div {...MASK_FROM_ANALYTICS} className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-card-glass shadow-2xl shadow-night/40 backdrop-blur-xl">
        <div aria-hidden="true" className="flex items-center justify-between bg-gradient-to-r from-night-3 to-night px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.25em] text-amber">
          <span>PRR · Parcel</span>
          <span className="flex gap-1.5">
            <span className="h-2 w-2 animate-blink rounded-full bg-teal" />
            <span className="h-2 w-2 rounded-full bg-amber" />
          </span>
        </div>
        <div aria-hidden="true" className="ticket-perforation h-2" />
        <div className="p-5 sm:p-7">
          <TrackingForm
            value={value}
            onValueChange={updateValue}
            onValidSubmit={(prr) => void runHandoff(prr)}
            onScanRequest={() => setScanning(true)}
            historyEnabled={history.enabled}
            historyAvailable={history.persistent}
            historyReady={history.ready}
            onHistoryEnabledChange={history.setEnabled}
            inputRef={inputRef}
          />
          <p className="mt-5 flex gap-2 rounded-xl border border-line bg-accent-soft/60 p-3 text-sm text-ink">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{t.form.officialNotice}</span>
          </p>
          {result ? <HandoffStatus key={`${result.prr}-${announcement}`} ref={statusRef} result={result} /> : null}
          <p role="status" aria-live="polite" data-testid="handoff-announcer" className="sr-only">
            {announcement}
          </p>
        </div>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-card-glass p-5 shadow-xl shadow-night/30 backdrop-blur-xl sm:p-6">
        <SearchHistory
          entries={history.entries}
          ready={history.ready}
          enabled={history.enabled}
          persistent={history.persistent}
          onTrackAgain={(prr) => {
            updateValue(prr);
            void runHandoff(prr);
          }}
          onRemove={history.remove}
          onClear={history.clear}
        />
      </div>

      <ScanReceiptDialog
        open={scanning}
        onClose={() => setScanning(false)}
        onPick={(prr) => {
          updateValue(prr);
          setScanning(false);
          setAnnouncement(format(t.scan.filled, { prr }));
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
      />
    </div>
  );
}
