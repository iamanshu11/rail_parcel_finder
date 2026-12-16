import type { ReactNode } from "react";
import { OFFICIAL_PORTAL_URL } from "@/lib/constants/app";
import { isOfficialPortalUrl } from "@/lib/tracking/official-portal";
import { ExternalLinkIcon } from "@/components/common/Icons";

export interface OfficialPortalLinkProps {
  /** Screen-reader text saying this is the official site and opens a new tab (translated). */
  srLabel: string;
  children?: ReactNode;
  className?: string;
  showIcon?: boolean;
}

/**
 * The only external link component in the app. Its destination is fixed to
 * the allow-listed official portal; callers cannot pass an href, so no page
 * can be turned into an open redirect. Opens in a new tab with
 * rel="noopener noreferrer".
 */
export function OfficialPortalLink({
  srLabel,
  children = "parcel.indianrail.gov.in",
  className = "font-semibold text-accent underline underline-offset-4 hover:no-underline",
  showIcon = true,
}: OfficialPortalLinkProps) {
  if (!isOfficialPortalUrl(OFFICIAL_PORTAL_URL)) return <span>{children}</span>;
  return (
    <a href={OFFICIAL_PORTAL_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      {showIcon ? <ExternalLinkIcon className="ml-1 inline h-3.5 w-3.5 align-baseline" /> : null}
      <span className="sr-only">{srLabel}</span>
    </a>
  );
}
