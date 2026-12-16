"use client";

import { MASK_FROM_ANALYTICS } from "@/lib/analytics/clarity";
import { useEffect, useId, useRef, type ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons rendered in the footer. */
  actions?: ReactNode;
  /** Wider dialog for richer content (e.g. the receipt scanner). */
  size?: "sm" | "lg";
}

/**
 * Accessible modal built on the native <dialog> element: `showModal()` gives
 * focus containment, Escape to close, an inert background and focus return to
 * the opener, without a third-party dependency.
 */
export function Modal({ open, onClose, title, description, children, actions, size = "sm" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!open && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Dialogs can show a PRR or a receipt photo: hide them from analytics recordings.
      {...MASK_FROM_ANALYTICS}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the backdrop targets the <dialog> element itself.
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto ${size === "lg" ? "w-[min(34rem,calc(100vw-1.5rem))]" : "w-[min(28rem,calc(100vw-2rem))]"} max-h-[calc(100dvh-2rem)] rounded-3xl border border-line bg-surface-raised p-0 text-ink shadow-2xl open:animate-fade-up`}
    >
      <div className="p-6">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {description ? (
          <div id={descriptionId} className="mt-2 text-sm text-ink-muted">
            {description}
          </div>
        ) : null}
        {children}
        {actions ? <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div> : null}
      </div>
    </dialog>
  );
}
