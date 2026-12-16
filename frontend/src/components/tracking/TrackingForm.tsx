"use client";

import { useId, useState, type FormEvent, type Ref } from "react";
import { TrackingInput } from "@/components/tracking/TrackingInput";
import { TrackingButton } from "@/components/tracking/TrackingButton";
import { sanitizePrrInput, validatePrr } from "@/lib/validation/prr.schema";
import { PRR_LENGTH } from "@/lib/constants/app";

export interface TrackingFormProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Called with a value that has passed validation. */
  onValidSubmit: (value: string) => void;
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
  historyEnabled,
  historyAvailable,
  historyReady,
  onHistoryEnabledChange,
  inputRef,
}: TrackingFormProps) {
  const inputId = useId();
  const historyId = useId();
  const [showFullValidation, setShowFullValidation] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const validation = validatePrr(value);
  const liveError =
    !validation.success &&
    (showFullValidation || validation.code === "too_long" || (validation.code === "all_zeros" && value.length === PRR_LENGTH))
      ? validation.message
      : null;

  function handleChange(raw: string) {
    const { value: cleaned, removedInvalid } = sanitizePrrInput(raw);
    // Sticky until the field is cleared or the form is submitted, so the
    // message doesn't vanish on the very next keystroke.
    if (removedInvalid) setNotice("Only digits 0–9 are allowed. Other characters were removed.");
    if (cleaned.length === 0) setNotice(null);
    onValueChange(cleaned);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowFullValidation(true);
    setNotice(null);
    if (validatePrr(value).success) onValidSubmit(value);
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Parcel tracking" className="space-y-4">
      <TrackingInput
        id={inputId}
        value={value}
        error={liveError}
        notice={notice}
        onChange={handleChange}
        onBlur={() => value.length > 0 && setShowFullValidation(true)}
        onClear={() => {
          onValueChange("");
          setNotice(null);
          setShowFullValidation(false);
        }}
        inputRef={inputRef}
      />

      <div className="flex items-start gap-3">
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
            Remember my searches on this device
          </label>
          <p id={`${historyId}-hint`} className="text-xs text-ink-muted">
            {historyReady && !historyAvailable
              ? "Your browser is blocking local storage, so history can’t be saved."
              : "Saved only in this browser. Never sent to any server. You can clear it at any time."}
          </p>
        </div>
      </div>

      <TrackingButton />
    </form>
  );
}
