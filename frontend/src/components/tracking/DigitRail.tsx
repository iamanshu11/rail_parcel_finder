import { TrainIcon } from "@/components/common/Icons";
import { PRR_LENGTH } from "@/lib/constants/app";

export type DigitRailState = "typing" | "complete" | "error";

const SEGMENT_COLOURS: Record<DigitRailState, string> = {
  typing: "bg-accent",
  complete: "bg-success",
  error: "bg-danger",
};

/**
 * Visual progress for the PRR: ten "sleepers" that light up as digits are
 * typed, with a small train hopping along to the latest digit. Purely
 * decorative (aria-hidden): the text counter next to the label carries the
 * same information for screen readers.
 */
export function DigitRail({ count, state }: { count: number; state: DigitRailState }) {
  const filled = Math.min(count, PRR_LENGTH);
  const head = Math.max(filled - 1, 0);

  return (
    <div aria-hidden="true" className="mt-3 grid grid-cols-10 gap-1.5">
      {Array.from({ length: PRR_LENGTH }, (_, index) => {
        const on = index < filled;
        return (
          <div key={index} className="relative flex flex-col items-center">
            <span className="flex h-6 items-end">
              {index === head ? (
                <TrainIcon
                  key={filled}
                  className={`h-5 w-5 animate-hop ${filled === 0 ? "text-line-strong" : state === "complete" ? "text-success" : state === "error" ? "text-danger" : "text-accent"}`}
                />
              ) : null}
            </span>
            <span
              className={`mt-1 h-2 w-full origin-bottom rounded-full transition-colors duration-200 ${on ? `${SEGMENT_COLOURS[state]} animate-pop` : "bg-line"}`}
            />
          </div>
        );
      })}
    </div>
  );
}
