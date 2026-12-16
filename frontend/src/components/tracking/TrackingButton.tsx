import { buttonClasses } from "@/components/common/Button";
import { ExternalLinkIcon } from "@/components/common/Icons";

export function TrackingButton() {
  return (
    <button type="submit" className={`${buttonClasses("primary", "lg")} w-full sm:w-auto`}>
      Track on official portal
      <ExternalLinkIcon className="h-4 w-4" />
    </button>
  );
}
