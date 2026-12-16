import type { ReactNode } from "react";
import type { ContentSectionData } from "@/lib/i18n/dictionaries";
import { Rich } from "@/components/i18n/Rich";

export interface ContentPageProps {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** Shared layout for text pages (help, about, privacy, disclaimer). */
export function ContentPage({ eyebrow, title, intro, children }: ContentPageProps) {
  return (
    <div>
      <div className="relative overflow-hidden border-b border-line bg-gradient-to-br from-night via-night-2 to-night-3 text-white">
        <div aria-hidden="true" className="hero-grid absolute inset-0" />
        <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 animate-float-a rounded-full bg-saffron/25 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          {eyebrow ? <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber">{eyebrow}</p> : null}
          <h1 className="mt-2 animate-fade-up text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          {intro ? <div className="mt-4 text-lg text-slate-200 [&_a]:text-amber">{intro}</div> : null}
        </div>
      </div>
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">{children}</div>
    </div>
  );
}

export function ContentSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="reveal scroll-mt-24">
      <h2 id={id ? `${id}-title` : undefined} className="flex items-center gap-3 text-xl font-bold text-ink">
        <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-gradient-to-b from-amber to-saffron" />
        {title}
      </h2>
      <div className="mt-3 space-y-3 leading-7 text-ink-muted [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** Renders dictionary-driven sections; {portal} and other slots are filled by the page. */
export function ContentSections({
  sections,
  slots = {},
}: {
  sections: readonly ContentSectionData[];
  slots?: Record<string, ReactNode>;
}) {
  return (
    <>
      {sections.map((section) => (
        <ContentSection key={section.title} title={section.title}>
          {section.paragraphs?.map((text, index) => (
            <p
              key={text}
              className={
                section.callout && index === 0
                  ? "rounded-2xl border border-line bg-surface-muted p-4 text-base font-medium text-ink"
                  : undefined
              }
            >
              <Rich text={text} slots={slots} />
            </p>
          ))}
          {section.list ? (
            <ul>
              {section.list.map((text) => (
                <li key={text}>
                  <Rich text={text} slots={slots} />
                </li>
              ))}
            </ul>
          ) : null}
          {section.after?.map((text) => (
            <p key={text}>
              <Rich text={text} slots={slots} />
            </p>
          ))}
        </ContentSection>
      ))}
    </>
  );
}

/** Marks a statement the research could not confirm with an official source. */
export function UnconfirmedNote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-ink">
      <strong>{label}</strong>
      {children}
    </p>
  );
}
