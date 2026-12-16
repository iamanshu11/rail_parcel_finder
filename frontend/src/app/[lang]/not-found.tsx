"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/common/Button";
import { useI18n } from "@/components/i18n/I18nProvider";
import { TrainIcon } from "@/components/common/Icons";

/**
 * Localised 404. not-found files receive no params, so the locale and text
 * come from the provider set up by the [lang] layout.
 */
export default function NotFound() {
  const { locale, t } = useI18n();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:py-28">
      <span aria-hidden="true" className="flex h-20 w-20 animate-hop items-center justify-center rounded-3xl bg-gradient-to-br from-night-3 to-night text-amber shadow-xl">
        <TrainIcon className="h-10 w-10" />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-signal">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t.notFound.title}</h1>
      <p className="mt-3 text-ink-muted">{t.notFound.body}</p>
      <Link href={`/${locale}`} className={`${buttonClasses("primary", "lg")} mt-8`}>
        {t.notFound.cta}
      </Link>
    </div>
  );
}
