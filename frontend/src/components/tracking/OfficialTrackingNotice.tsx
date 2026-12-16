import { InfoIcon } from "@/components/common/Icons";

/** Sets expectations before the user submits: the lookup happens on the official site. */
export function OfficialTrackingNotice() {
  return (
    <p className="flex gap-2 rounded-lg border border-line bg-accent-soft/60 p-3 text-sm text-ink">
      <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <span>
        You’ll be taken to the official Indian Railways parcel portal in a new tab to complete the lookup.
        This app doesn’t fetch or display parcel status itself.
      </span>
    </p>
  );
}
