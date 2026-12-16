import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

/** Renders a client component inside the i18n provider, as the [lang] layout does. */
export function renderWithI18n(ui: ReactElement, locale: Locale = "en") {
  return render(
    <I18nProvider locale={locale} ui={getDictionary(locale).ui}>
      {ui}
    </I18nProvider>,
  );
}
