import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackingWorkspace } from "@/components/tracking/TrackingWorkspace";
import { TrackingInstructions } from "@/components/tracking/TrackingInstructions";
import { RailwayScene } from "@/components/home/RailwayScene";
import { FeatureGrid } from "@/components/home/FeatureGrid";
import { FaqList } from "@/components/common/FaqList";
import { ArrowRightIcon, CheckIcon, CloseIcon } from "@/components/common/Icons";
import { ROUTES } from "@/lib/constants/routes";
import { hasLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return pageMetadata(lang, ROUTES.home, undefined, meta.description);
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const { home } = dict;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-night via-night-2 to-night-3 pb-24 text-white">
        <RailwayScene />
        <div className="relative mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
          <div className="max-w-3xl">
            <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="motion-safe-only absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
              </span>
              {home.badge}
            </p>
            <h1 className="mt-5 animate-fade-up text-4xl font-black leading-[1.05] tracking-tight [animation-delay:80ms] sm:text-6xl">
              {home.titleLead} <span className="text-gradient-signal">{home.titleAccent}</span>
            </h1>
            <p className="mt-4 max-w-2xl animate-fade-up text-base text-slate-300 [animation-delay:160ms] sm:text-lg">{home.subtitle}</p>
            <ul className="mt-5 flex animate-fade-up flex-wrap gap-2 [animation-delay:240ms]">
              {home.pills.map((pill) => (
                <li key={pill} className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100">
                  {pill}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 animate-fade-up [animation-delay:320ms] sm:mt-10">
            <TrackingWorkspace />
          </div>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="reveal max-w-2xl">
          <h2 id="features-heading" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {home.featuresHeading}
          </h2>
          <p className="mt-2 text-ink-muted">{home.featuresIntro}</p>
        </div>
        <div className="mt-8">
          <FeatureGrid features={home.features} />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="border-y border-line bg-surface-muted">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="reveal max-w-2xl">
            <h2 id="how-heading" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {home.howHeading}
            </h2>
            <p className="mt-2 text-ink-muted">{home.howIntro}</p>
          </div>
          <div className="mt-10">
            <TrackingInstructions steps={home.steps} stepLabel={home.stepLabel} />
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="reveal rounded-3xl border border-line bg-surface-raised p-6">
              <h3 className="text-lg font-bold text-ink">{home.doesHeading}</h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-muted">
                {home.does.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                      <CheckIcon className="h-4 w-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal rounded-3xl border border-line bg-surface-raised p-6">
              <h3 className="text-lg font-bold text-ink">{home.doesNotHeading}</h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-muted">
                {home.doesNot.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
                      <CloseIcon className="h-4 w-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="faq-heading" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {home.faqHeading}
          </h2>
          <Link
            href={localePath(lang, ROUTES.help)}
            className="group inline-flex items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            {home.allHelp}
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-6">
          <FaqList items={dict.faq.filter((item) => item.featured)} unconfirmedLabel={dict.ui.common.unconfirmedLabel} />
        </div>
      </section>
    </>
  );
}
