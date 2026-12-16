import { format } from "@/lib/i18n/format";

export interface Step {
  title: string;
  body: string;
}

/**
 * "Route map" of the three steps: stations joined by an animated track.
 * Horizontal on wide screens, vertical on phones.
 */
export function TrackingInstructions({ steps, stepLabel }: { steps: readonly Step[]; stepLabel: string }) {
  return (
    <div className="relative">
      <svg aria-hidden="true" className="absolute left-0 right-0 top-6 hidden h-2 w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 2">
        <line x1="8" y1="1" x2="92" y2="1" className="animate-dash stroke-line-strong" strokeWidth="0.6" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className="relative grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="reveal group relative rounded-3xl border border-line bg-surface-raised p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            <span
              aria-hidden="true"
              className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-night-3 to-night text-lg font-extrabold text-amber shadow-md ring-4 ring-surface transition-transform duration-300 group-hover:rotate-6"
            >
              {index + 1}
            </span>
            <h3 className="mt-4 font-bold text-ink">
              <span className="sr-only">{format(stepLabel, { n: index + 1 })}</span>
              {step.title}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
