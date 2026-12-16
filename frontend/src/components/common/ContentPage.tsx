import type { ReactNode } from "react";

export interface ContentPageProps {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** Shared layout for text pages (help, about, privacy, disclaimer). */
export function ContentPage({ eyebrow, title, intro, children }: ContentPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      {eyebrow ? <p className="text-sm font-semibold uppercase tracking-wide text-accent">{eyebrow}</p> : null}
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
      {intro ? <div className="mt-4 text-lg text-ink-muted">{intro}</div> : null}
      <div className="mt-10 space-y-10">{children}</div>
    </div>
  );
}

export function ContentSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="scroll-mt-24">
      <h2 id={id ? `${id}-title` : undefined} className="text-xl font-semibold text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 leading-7 text-ink-muted [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** Marks a statement the research could not confirm with an official source. */
export function UnconfirmedNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-ink">
      <strong>Please confirm with Indian Railways: </strong>
      {children}
    </p>
  );
}
