import Link from "next/link";
import { TrackingWorkspace } from "@/components/tracking/TrackingWorkspace";
import { TrackingInstructions } from "@/components/tracking/TrackingInstructions";
import { FaqList } from "@/components/common/FaqList";
import { CheckIcon, CloseIcon } from "@/components/common/Icons";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { ROUTES } from "@/lib/constants/routes";

const DOES = [
  "Checks that your PRR has the correct 10-digit format",
  "Copies the PRR and opens the official portal for you",
  "Remembers recent PRRs on your device, if you choose",
] as const;

const DOES_NOT = [
  "Fetch or display parcel status itself",
  "Solve or skip the official portal’s security question",
  "Send your PRR to any server, analytics or advertiser",
] as const;

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              Indian Railways parcels · PRR numbers only
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Track Your Indian Railways Parcel
            </h1>
            <p className="mt-3 text-base text-ink-muted sm:text-lg">
              Enter your 10-digit PRR number to access the official Indian Railways parcel tracking facility.
            </p>
          </div>
          <div className="mt-6 sm:mt-8">
            <TrackingWorkspace />
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 id="how-heading" className="text-2xl font-bold tracking-tight text-ink">
          How it works
        </h2>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Indian Railways shows parcel status on its own portal, behind a short security question. We make getting
          there quicker and keep the lookup on the official site.
        </p>
        <div className="mt-8">
          <TrackingInstructions />
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface-raised p-5">
            <h3 className="font-semibold text-ink">What this app does</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {DOES.map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-surface-raised p-5">
            <h3 className="font-semibold text-ink">What it doesn’t do</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {DOES_NOT.map((item) => (
                <li key={item} className="flex gap-2">
                  <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="faq-heading" className="text-2xl font-bold tracking-tight text-ink">
            Frequently asked questions
          </h2>
          <Link href={ROUTES.help} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
            All help topics
          </Link>
        </div>
        <div className="mt-6">
          <FaqList items={FAQ_ITEMS.filter((item) => item.featured)} />
        </div>
      </section>
    </>
  );
}
