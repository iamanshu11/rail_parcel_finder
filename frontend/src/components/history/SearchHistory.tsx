"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { HistoryIcon, ShieldIcon } from "@/components/common/Icons";
import { HistoryItem } from "@/components/history/HistoryItem";
import { ClearHistoryDialog } from "@/components/history/ClearHistoryDialog";
import type { HistoryEntry } from "@/types/tracking";

export interface SearchHistoryProps {
  entries: readonly HistoryEntry[];
  ready: boolean;
  enabled: boolean;
  persistent: boolean;
  onTrackAgain: (prr: string) => void;
  onRemove: (prr: string) => void;
  onClear: () => void;
}

export function SearchHistory({
  entries,
  ready,
  enabled,
  persistent,
  onTrackAgain,
  onRemove,
  onClear,
}: SearchHistoryProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <section aria-labelledby="history-heading" className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 id="history-heading" className="flex items-center gap-2 text-base font-semibold text-ink">
          <HistoryIcon className="h-5 w-5 text-ink-muted" />
          Recent searches
        </h2>
        {entries.length > 0 ? (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            Clear all
          </Button>
        ) : null}
      </div>

      <p className="mt-1 flex items-start gap-1.5 text-xs text-ink-muted">
        <ShieldIcon className="mt-px h-3.5 w-3.5 shrink-0" />
        Stored only on this device, never sent to a server.
      </p>

      <div className="mt-3 flex-1">
        {!ready ? (
          <p className="py-6 text-center text-sm text-ink-muted">Loading your saved searches…</p>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={<HistoryIcon className="h-6 w-6" />}
            title="No saved searches"
            description={
              !persistent
                ? "Your browser is blocking local storage, so searches can’t be remembered."
                : enabled
                  ? "PRRs you track will appear here for quick reuse."
                  : "Turn on “Remember my searches” to keep PRRs here for quick reuse."
            }
          />
        ) : (
          <ul aria-label="Saved PRR numbers" className="divide-y divide-line">
            {entries.map((entry) => (
              <HistoryItem key={entry.prr} entry={entry} onTrackAgain={onTrackAgain} onRemove={onRemove} />
            ))}
          </ul>
        )}
      </div>

      <ClearHistoryDialog
        open={confirming}
        count={entries.length}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          onClear();
          setConfirming(false);
        }}
      />
    </section>
  );
}
