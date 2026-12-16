import type { FaqItemData } from "@/lib/i18n/dictionaries";
import { UnconfirmedNote } from "@/components/common/ContentPage";

/**
 * FAQ accordion using native <details>/<summary>: keyboard and screen-reader
 * accessible with no client JavaScript.
 */
export function FaqList({
  items,
  unconfirmedLabel,
  headingLevel = 3,
}: {
  items: readonly FaqItemData[];
  unconfirmedLabel: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details
          key={item.id}
          id={item.id}
          className="group reveal scroll-mt-24 rounded-2xl border border-line bg-surface-raised px-5 py-1 shadow-sm transition-shadow open:pb-4 open:shadow-md hover:border-line-strong"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <Heading className="text-base font-semibold text-ink">{item.question}</Heading>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-bold text-brand transition-transform duration-300 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <div className="space-y-2 text-sm leading-6 text-ink-muted">
            {item.answer.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {item.unconfirmed ? <UnconfirmedNote label={unconfirmedLabel}>{item.unconfirmed}</UnconfirmedNote> : null}
          </div>
        </details>
      ))}
    </div>
  );
}
