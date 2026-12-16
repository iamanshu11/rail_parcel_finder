"use client";

import { Button } from "@/components/common/Button";
import { ExternalLinkIcon, TrashIcon } from "@/components/common/Icons";
import { ShareButton } from "@/components/tracking/ShareButton";
import { useI18n } from "@/components/i18n/I18nProvider";
import { HTML_LANG } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { formatSearchDate } from "@/lib/utils/formatting";
import type { HistoryEntry } from "@/types/tracking";

export interface HistoryItemProps {
  entry: HistoryEntry;
  onTrackAgain: (prr: string) => void;
  onRemove: (prr: string) => void;
}

export function HistoryItem({ entry, onTrackAgain, onRemove }: HistoryItemProps) {
  const { locale, t } = useI18n();
  const searched = formatSearchDate(entry.searchedAt, HTML_LANG[locale]);

  return (
    <li className="group relative flex animate-fade-up flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-surface p-3 pl-4 transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-amber to-saffron" />
      <div className="min-w-0">
        <p className="font-mono text-lg font-bold tracking-[0.14em] text-ink">{entry.prr}</p>
        {searched ? (
          <p className="text-xs text-ink-muted">
            <time dateTime={entry.searchedAt}>{format(t.history.searched, { date: searched })}</time>
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button size="sm" variant="secondary" onClick={() => onTrackAgain(entry.prr)}>
          {t.history.trackAgain}
          <span className="sr-only">{format(t.history.trackAgainSr, { prr: entry.prr })}</span>
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </Button>
        <ShareButton prr={entry.prr} display="icon" variant="ghost" size="sm" />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onRemove(entry.prr)}
          aria-label={format(t.history.remove, { prr: entry.prr })}
          title={format(t.history.remove, { prr: entry.prr })}
          className="w-9 px-0 hover:text-danger"
        >
          <TrashIcon className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
