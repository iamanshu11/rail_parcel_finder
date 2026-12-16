"use client";

import { useId, useState, type FormEvent, type Ref } from "react";
import { TrackingInput } from "@/components/tracking/TrackingInput";
import { Button } from "@/components/common/Button";
import { ArrowRightIcon, ScanIcon } from "@/components/common/Icons";
import { useI18n } from "@/components/i18n/I18nProvider";
import { sanitizePrrInput, validatePrr } from "@/lib/validation/prr.schema";
import { PRR_LENGTH } from "@/lib/constants/app";

export interface TrackingFormProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Called with a value that has passed validation. */
  onValidSubmit: (value: string) => void;
  onScanRequest: () => void;
  historyEnabled: boolean;
  historyAvailable: boolean;
  historyReady: boolean;
  onHistoryEnabledChange: (enabled: boolean) => void;
  inputRef?: Ref<HTMLInputElement>;
}

/**
 * PRR entry form. Validates as the user types (characters and over-length
 * immediately; "too short" only after blur or submit, so it does not nag
 * mid-entry) and again on submit. Invalid input can never start a hand-off.
 */
export function TrackingForm({
  value,
  onValueChange,
  onValidSubmit,
  onScanRequest,
  historyEnabled,
  historyAvailable,
  historyReady,
  onHistoryEnabledChange,
  inputRef,
}: TrackingFormProps) {
  const { t } = useI18n();
  const inputId = useId();
  const historyId = useId();
  const [showFullValidation, setShowFullValidation] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const validation = validatePrr(value);
  const liveError =
    !validation.success &&
    (showFullValidation || validation.code === "too_long" || (validation.code === "all_zeros" && value.length === PRR_LENGTH))
      ? t.form.errors[validation.code]
      : null;

  function handleChange(raw: string) {
    const { value: cleaned, removedInvalid } = sanitizePrrInput(raw);
    // Sticky until the field is cleared or the form is submitted, so the
    // message doesn't vanish on the very next keystroke.
    if (removedInvalid) setNotice(t.form.notice);
    if (cleaned.length === 0) setNotice(null);
    onValueChange(cleaned);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowFullValidation(true);
    setNotice(null);
    if (validatePrr(value).success) onValidSubmit(value);
    else setShake(true);
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label={t.form.formLabel} className="space-y-5">
      <TrackingInput
        id={inputId}
        value={value}
        error={liveError}
        notice={notice}
        valid={validation.success}
        shake={shake}
        onShakeEnd={() => setShake(false)}
        onChange={handleChange}
        onBlur={() => value.length > 0 && setShowFullValidation(true)}
        onClear={() => {
          onValueChange("");
          setNotice(null);
          setShowFullValidation(false);
        }}
        inputRef={inputRef}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="group relative inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-brand px-6 text-base font-bold text-brand-contrast shadow-lg shadow-brand/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-strong hover:shadow-xl active:translate-y-0 active:scale-[0.98] sm:w-auto sm:flex-1"
        >
          <span aria-hidden="true" className="motion-safe-only absolute inset-y-0 left-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <span className="relative">{t.form.submit}</span>
          <ArrowRightIcon className="relative h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
        <Button variant="secondary" size="lg" onClick={onScanRequest} className="h-14 rounded-2xl border-2 border-dashed">
          <ScanIcon className="h-5 w-5" />
          {t.form.scan}
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-surface-muted/70 p-3">
        <input
          id={historyId}
          type="checkbox"
          checked={historyEnabled}
          disabled={!historyReady || !historyAvailable}
          onChange={(event) => onHistoryEnabledChange(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-line-strong accent-brand"
          aria-describedby={`${historyId}-hint`}
        />
        <div>
          <label htmlFor={historyId} className="text-sm font-medium text-ink">
            {t.form.remember}
          </label>
          <p id={`${historyId}-hint`} className="text-xs text-ink-muted">
            {historyReady && !historyAvailable ? t.form.storageBlocked : t.form.rememberHint}
          </p>
        </div>
      </div>
    </form>
  );
}
