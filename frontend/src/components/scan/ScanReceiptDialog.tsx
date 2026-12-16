"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { CameraIcon, ImageIcon, ShieldIcon, SparkIcon, WarningIcon } from "@/components/common/Icons";
import { useI18n } from "@/components/i18n/I18nProvider";
import { format } from "@/lib/i18n/format";
import { isImageFile } from "@/lib/scan/image";
import { extractPrrCandidates, type PrrCandidate } from "@/lib/scan/prr-extract";
import { recognizeReceipt, type OcrProgress } from "@/lib/scan/ocr";

type ScanState =
  | { step: "idle"; message?: string }
  | { step: "working"; progress: OcrProgress }
  | { step: "results"; candidates: PrrCandidate[] }
  | { step: "failed"; message: string };

export interface ScanReceiptDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called with the number the user picked. Never submits by itself. */
  onPick: (prr: string) => void;
}

/** Overall progress: loading the engine is the first 35%, reading the rest. */
function overallPercent({ phase, progress }: OcrProgress): number {
  return Math.round(phase === "loading" ? progress * 35 : 35 + progress * 65);
}

/**
 * Receipt scanner. The photo is read on the device (see lib/scan/ocr.ts),
 * every 10-digit number found is offered as a choice, and nothing happens
 * until the user picks one. The photo is never uploaded and is released
 * when the dialog closes.
 */
export function ScanReceiptDialog({ open, onClose, onPick }: ScanReceiptDialogProps) {
  const { t } = useI18n();
  const [state, setState] = useState<ScanState>({ step: "idle" });
  const [preview, setPreview] = useState<string | null>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);

  const previewRef = useRef<string | null>(null);

  // On unmount only: stop any running scan and release the photo.
  useEffect(
    () => () => {
      controller.current?.abort();
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function showPreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreview(url);
  }

  /** Stops any running scan, releases the photo and returns to the start. */
  function reset() {
    controller.current?.abort();
    controller.current = null;
    showPreview(null);
    setState({ step: "idle" });
  }

  function close() {
    reset();
    onClose();
  }

  function pick(prr: string) {
    reset();
    onPick(prr);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!isImageFile(file)) {
      setState({ step: "idle", message: t.scan.notImage });
      return;
    }

    controller.current?.abort();
    const scan = new AbortController();
    controller.current = scan;
    showPreview(URL.createObjectURL(file));
    setState({ step: "working", progress: { phase: "loading", progress: 0 } });

    try {
      const text = await recognizeReceipt(
        file,
        (progress) => {
          if (!scan.signal.aborted) setState({ step: "working", progress });
        },
        scan.signal,
      );
      if (scan.signal.aborted) return;
      setState({ step: "results", candidates: extractPrrCandidates(text) });
    } catch {
      if (!scan.signal.aborted) setState({ step: "failed", message: t.scan.error });
    }
  }

  const working = state.step === "working";
  const percent = working ? overallPercent(state.progress) : 0;

  return (
    <Modal open={open} onClose={close} size="lg" title={t.scan.title} description={t.scan.intro}
      actions={
        <Button variant="ghost" onClick={close}>
          {t.common.close}
        </Button>
      }
    >
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void handleFile(e)} />
      <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void handleFile(e)} />

      <div className="mt-5 space-y-4">
        {preview ? (
          <div className="relative h-56 overflow-hidden rounded-2xl border border-line bg-night">
            {/* Local blob: preview only; `unoptimized` keeps it off the image optimiser, so it never leaves the device. */}
            <Image src={preview} alt={t.scan.previewAlt} fill unoptimized sizes="34rem" className={`object-contain transition-opacity ${working ? "opacity-70" : ""}`} />
            {working ? (
              <span aria-hidden="true" className="motion-safe-only absolute inset-x-0 h-1 animate-laser bg-gradient-to-r from-transparent via-teal to-transparent shadow-[0_0_18px_4px] shadow-teal/60" />
            ) : null}
          </div>
        ) : null}

        {working ? (
          <div>
            <div className="flex items-center justify-between text-sm font-medium text-ink">
              <span>{state.progress.phase === "loading" ? t.scan.loadingEngine : t.scan.reading}</span>
              <span className="tabular-nums text-ink-muted">{format(t.scan.progress, { percent })}</span>
            </div>
            <progress
              value={percent}
              max={100}
              aria-label={state.progress.phase === "loading" ? t.scan.loadingEngine : t.scan.reading}
              className="mt-2 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent [&::-webkit-progress-value]:transition-all"
            />
          </div>
        ) : null}

        <div aria-live="polite">
          {state.step === "results" ? (
            state.candidates.length > 0 ? (
              <div>
                <p className="flex items-start gap-2 text-sm font-medium text-ink">
                  <SparkIcon className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                  {state.candidates.length === 1 ? t.scan.foundOne : format(t.scan.foundMany, { count: state.candidates.length })}
                </p>
                <ul className="mt-3 grid gap-2">
                  {state.candidates.map((candidate, index) => (
                    <li key={candidate.prr} className={`animate-fade-up ${index === 1 ? "[animation-delay:80ms]" : index > 1 ? "[animation-delay:160ms]" : ""}`}>
                      <button
                        type="button"
                        onClick={() => pick(candidate.prr)}
                        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
                      >
                        <span className="sr-only">{format(t.scan.use, { prr: candidate.prr })}</span>
                        <span aria-hidden="true" className="font-mono text-xl font-bold tracking-[0.18em] text-ink">
                          {candidate.prr}
                        </span>
                        {candidate.kind !== "unlabelled" ? (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${candidate.kind === "labelled" ? "bg-success-soft text-success" : "bg-warning-soft text-warning"}`}
                          >
                            {candidate.kind === "labelled" ? t.scan.labelled : t.scan.maybePhone}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="flex items-start gap-2 rounded-xl bg-warning-soft p-3 text-sm text-ink">
                <WarningIcon className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                {t.scan.none}
              </p>
            )
          ) : null}
          {state.step === "failed" || (state.step === "idle" && state.message) ? (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-sm text-ink">
              <WarningIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
              {state.message}
            </p>
          ) : null}
        </div>

        {!working ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button size="lg" onClick={() => cameraInput.current?.click()} className="h-14 rounded-2xl">
              <CameraIcon className="h-5 w-5" />
              {state.step === "idle" ? t.scan.takePhoto : t.scan.tryAnother}
            </Button>
            <Button variant="secondary" size="lg" onClick={() => fileInput.current?.click()} className="h-14 rounded-2xl">
              <ImageIcon className="h-5 w-5" />
              {t.scan.chooseImage}
            </Button>
          </div>
        ) : null}

        <div className="space-y-1.5 rounded-xl bg-surface-muted p-3 text-xs text-ink-muted">
          <p className="flex items-start gap-1.5 font-medium text-ink">
            <ShieldIcon className="mt-px h-3.5 w-3.5 shrink-0 text-success" />
            {t.scan.privacy}
          </p>
          <p>{t.scan.firstUse}</p>
        </div>
      </div>
    </Modal>
  );
}
