"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/browser/clipboard";

export type CopyState = "idle" | "copied" | "failed";

/**
 * Copy-to-clipboard with a short-lived status for button feedback.
 * The status resets to "idle" after `resetAfterMs`.
 */
export function useClipboard(resetAfterMs = 2500) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(
    async (text: string) => {
      const result = await copyText(text);
      setState(result);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), resetAfterMs);
      return result;
    },
    [resetAfterMs],
  );

  return { state, copy };
}
