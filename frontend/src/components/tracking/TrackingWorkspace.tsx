"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/common/Card";
import { TrackingForm } from "@/components/tracking/TrackingForm";
import { HandoffStatus } from "@/components/tracking/HandoffStatus";
import { OfficialTrackingNotice } from "@/components/tracking/OfficialTrackingNotice";
import { SearchHistory } from "@/components/history/SearchHistory";
import { useTrackingHistory } from "@/hooks/useTrackingHistory";
import { browserHandoffDependencies, startOfficialHandoff } from "@/lib/tracking/handoff";
import type { HandoffResult } from "@/types/tracking";

function announce(result: HandoffResult): string {
  const portal =
    result.portal === "opened"
      ? "The official parcel portal opened in a new tab."
      : "Your browser blocked the new tab. Use the Open official portal button.";
  const clipboard =
    result.clipboard === "copied" ? `PRR ${result.prr} copied.` : "The PRR could not be copied automatically.";
  return `${portal} ${clipboard}`;
}

/**
 * Client island that owns the tracking form, hand-off result and history.
 * All business logic lives in lib/ (validation, hand-off, storage); this
 * component only wires it to the UI.
 */
export function TrackingWorkspace() {
  const history = useTrackingHistory();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<HandoffResult | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLElement>(null);

  async function runHandoff(prr: string) {
    // Called directly from a click/submit handler so the browser treats the
    // new tab and the clipboard write as user-initiated.
    const outcome = await startOfficialHandoff(prr, browserHandoffDependencies(history.add));
    if (!outcome.ok) return;
    setResult(outcome.result);
    setAnnouncement(announce(outcome.result));
    if (outcome.result.portal === "blocked") {
      // Bring the fallback button into view when the new tab was blocked.
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Card className="sm:p-7">
        <TrackingForm
          value={value}
          onValueChange={(next) => {
            setValue(next);
            if (result && next !== result.prr) setResult(null);
          }}
          onValidSubmit={(prr) => void runHandoff(prr)}
          historyEnabled={history.enabled}
          historyAvailable={history.persistent}
          historyReady={history.ready}
          onHistoryEnabledChange={history.setEnabled}
        />
        <div className="mt-5">
          <OfficialTrackingNotice />
        </div>
        {result ? <HandoffStatus key={`${result.prr}-${announcement}`} ref={statusRef} result={result} /> : null}
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </Card>

      <Card>
        <SearchHistory
          entries={history.entries}
          ready={history.ready}
          enabled={history.enabled}
          persistent={history.persistent}
          onTrackAgain={(prr) => {
            setValue(prr);
            void runHandoff(prr);
          }}
          onRemove={history.remove}
          onClear={history.clear}
        />
      </Card>
    </div>
  );
}
