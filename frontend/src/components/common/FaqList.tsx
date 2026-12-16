import type { FaqItem } from "@/lib/content/faq";
import { UnconfirmedNote } from "@/components/common/ContentPage";

/**
 * FAQ accordion using native <details>/<summary>: keyboard and screen-reader
 * accessible with no client JavaScript.
 */
export function FaqList({ items, headingLevel = 3 }: { items: readonly FaqItem[]; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface-raised">
      {items.map((item) => (
        <details key={item.id} id={item.id} className="group scroll-mt-24 px-5 py-1 open:pb-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <Heading className="text-base font-semibold text-ink">{item.question}</Heading>
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <div className="space-y-2 text-sm leading-6 text-ink-muted">
            {item.answer.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {item.unconfirmed ? <UnconfirmedNote>{item.unconfirmed}</UnconfirmedNote> : null}
          </div>
        </details>
      ))}
    </div>
  );
}
