"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { HistoryIcon, ShieldIcon } from "@/components/common/Icons";
import { HistoryItem } from "@/components/history/HistoryItem";
import { ClearHistoryDialog } from "@/components/history/ClearHistoryDialog";
import { useI18n } from "@/components/i18n/I18nProvider";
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

export function SearchHistory({ entries, ready, enabled, persistent, onTrackAgain, onRemove, onClear }: SearchHistoryProps) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);

  return (
    <section aria-labelledby="history-heading" className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 id="history-heading" className="flex items-center gap-2 text-lg font-bold text-ink">
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-brand">
            <HistoryIcon className="h-5 w-5" />
          </span>
          {t.history.heading}
          {entries.length > 0 ? (
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">{entries.length}</span>
          ) : null}
        </h2>
        {entries.length > 0 ? (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            {t.history.clearAll}
          </Button>
        ) : null}
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-muted">
        <ShieldIcon className="mt-px h-3.5 w-3.5 shrink-0 text-success" />
        {t.history.privacyNote}
      </p>

      <div className="mt-4 flex-1">
        {!ready ? (
          <p className="py-6 text-center text-sm text-ink-muted">{t.history.loading}</p>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={<HistoryIcon className="h-6 w-6" />}
            title={t.history.emptyTitle}
            description={!persistent ? t.history.emptyBlocked : enabled ? t.history.emptyEnabled : t.history.emptyDisabled}
          />
        ) : (
          <ul aria-label={t.history.listLabel} className="space-y-2">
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
