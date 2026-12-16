"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { UiDictionary } from "@/lib/i18n/dictionaries";

interface I18nValue {
  locale: Locale;
  t: UiDictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

/** Gives client components the current locale and its UI strings. */
export function I18nProvider({ locale, ui, children }: { locale: Locale; ui: UiDictionary; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: ui }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
