"use client";

import { Button } from "@/components/common/Button";
import { ExternalLinkIcon, TrashIcon } from "@/components/common/Icons";
import { formatSearchDate } from "@/lib/utils/formatting";
import type { HistoryEntry } from "@/types/tracking";

export interface HistoryItemProps {
  entry: HistoryEntry;
  onTrackAgain: (prr: string) => void;
  onRemove: (prr: string) => void;
}

export function HistoryItem({ entry, onTrackAgain, onRemove }: HistoryItemProps) {
  const searched = formatSearchDate(entry.searchedAt);

  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-mono text-base font-semibold tracking-wider text-ink">{entry.prr}</p>
        {searched ? (
          <p className="text-xs text-ink-muted">
            Searched <time dateTime={entry.searchedAt}>{searched}</time>
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onTrackAgain(entry.prr)}
        >
          Track again
          <span className="sr-only"> PRR {entry.prr} on the official portal</span>
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onRemove(entry.prr)}
          aria-label={`Remove PRR ${entry.prr} from history`}
          className="w-9 px-0"
        >
          <TrashIcon className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
