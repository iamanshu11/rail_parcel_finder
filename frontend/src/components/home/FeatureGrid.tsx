import type { ComponentType, SVGProps } from "react";
import { LanguageIcon, ScanIcon, ShareIcon, ShieldIcon } from "@/components/common/Icons";

const ICONS: ComponentType<SVGProps<SVGSVGElement>>[] = [ScanIcon, ShareIcon, LanguageIcon, ShieldIcon];
const ACCENTS = [
  "from-amber/25 to-saffron/10 text-signal",
  "from-teal/25 to-accent/10 text-accent",
  "from-saffron/25 to-amber/10 text-signal",
  "from-success/25 to-teal/10 text-success",
];

export interface Feature {
  title: string;
  body: string;
}

/** Bento grid of what's new and what's private. Hover lifts with a glowing border. */
export function FeatureGrid({ features }: { features: readonly Feature[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {features.map((feature, index) => {
        const Icon = ICONS[index] ?? ShieldIcon;
        return (
          <li key={feature.title} className="reveal glow-border group rounded-3xl">
            <div className="h-full rounded-3xl border border-line bg-surface-raised p-5 transition-transform duration-300 group-hover:-translate-y-1">
              <span
                aria-hidden="true"
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${ACCENTS[index] ?? ACCENTS[0]} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">{feature.title}</h3>
              <p className="mt-1 text-sm text-ink-muted">{feature.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
