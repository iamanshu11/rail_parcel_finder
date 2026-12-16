"use client";

import type { Ref } from "react";
import { Input } from "@/components/common/Input";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { CheckIcon, CloseIcon } from "@/components/common/Icons";
import { DigitRail, type DigitRailState } from "@/components/tracking/DigitRail";
import { useI18n } from "@/components/i18n/I18nProvider";
import { PRR_LENGTH } from "@/lib/constants/app";
import { format } from "@/lib/i18n/format";

export interface TrackingInputProps {
  id: string;
  value: string;
  error: string | null;
  notice: string | null;
  valid: boolean;
  /** True after a rejected submit, until the shake animation ends. */
  shake: boolean;
  onShakeEnd: () => void;
  onChange: (raw: string) => void;
  onBlur: () => void;
  onClear: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

export function TrackingInput({ id, value, error, notice, valid, shake, onShakeEnd, onChange, onBlur, onClear, inputRef }: TrackingInputProps) {
  const { t } = useI18n();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const state: DigitRailState = error ? "error" : valid ? "complete" : "typing";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold uppercase tracking-wider text-ink">
          {t.form.label}
        </label>
        <span className="flex items-center gap-2 text-xs tabular-nums text-ink-muted">
          {valid ? (
            <span className="inline-flex animate-hop items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 font-semibold text-success">
              <CheckIcon className="h-3.5 w-3.5" />
              {t.form.ready}
            </span>
          ) : null}
          {format(t.form.counter, { count: value.length, total: PRR_LENGTH })}
        </span>
      </div>
      <p id={hintId} className="mt-1 text-sm text-ink-muted">
        {t.form.hint}
      </p>
      <div className={`relative mt-3 ${shake ? "animate-shake" : ""}`} onAnimationEnd={onShakeEnd}>
        <Input
          ref={inputRef}
          id={id}
          // Deliberately no `name`: if the form were ever submitted natively
          // (before JavaScript loads), the PRR would end up in the page URL.
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={t.form.placeholder}
          value={value}
          invalid={Boolean(error)}
          valid={valid}
          aria-describedby={`${hintId} ${errorId}`}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="h-16 rounded-2xl pr-14 font-mono text-2xl tracking-[0.18em] placeholder:font-sans placeholder:text-lg placeholder:tracking-normal sm:text-3xl sm:tracking-[0.22em]"
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="sr-only">{t.form.clear}</span>
          </button>
        ) : null}
      </div>
      <DigitRail count={value.length} state={state} />
      <div className="mt-2">
        <ErrorMessage id={errorId} message={error ?? notice} />
      </div>
    </div>
  );
}
