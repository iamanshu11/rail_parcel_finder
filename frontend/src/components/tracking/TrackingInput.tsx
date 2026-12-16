"use client";

import type { Ref } from "react";
import { Input } from "@/components/common/Input";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { CloseIcon } from "@/components/common/Icons";
import { PRR_LENGTH } from "@/lib/constants/app";

export interface TrackingInputProps {
  id: string;
  value: string;
  error: string | null;
  notice: string | null;
  onChange: (raw: string) => void;
  onBlur: () => void;
  onClear: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

export function TrackingInput({
  id,
  value,
  error,
  notice,
  onChange,
  onBlur,
  onClear,
  inputRef,
}: TrackingInputProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const countId = `${id}-count`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          PRR number
        </label>
        <span id={countId} className="text-xs tabular-nums text-ink-muted">
          {value.length}/{PRR_LENGTH} digits
        </span>
      </div>
      <p id={hintId} className="mt-1 text-sm text-ink-muted">
        The 10-digit number printed on your Parcel Way Bill (PWB) or Luggage Ticket (LT).
      </p>
      <div className="relative mt-2">
        <Input
          ref={inputRef}
          id={id}
          name="prr"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="e.g. 1234567890"
          value={value}
          invalid={Boolean(error)}
          aria-describedby={`${hintId} ${errorId}`}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="pr-12 font-mono text-lg tracking-[0.12em]"
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="sr-only">Clear PRR number</span>
          </button>
        ) : null}
      </div>
      <div className="mt-1.5">
        <ErrorMessage id={errorId} message={error ?? notice} />
      </div>
    </div>
  );
}
