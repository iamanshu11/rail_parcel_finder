import type { Locale } from "@/lib/i18n/config";
import { en, type Dictionary } from "./en";
import { hi } from "./hi";

export type { Dictionary, UiDictionary, ContentSectionData, FaqItemData } from "./en";

const DICTIONARIES: Record<Locale, Dictionary> = { en, hi };

/**
 * Both dictionaries are small text-only modules, so they are imported
 * statically. Server components read the whole dictionary; client components
 * receive only `ui` through <I18nProvider>.
 */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
