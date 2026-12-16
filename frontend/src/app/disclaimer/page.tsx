import type { Metadata } from "next";
import { ContentPage, ContentSection } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: `${siteConfig.name} is an independent assistance app, not affiliated with Indian Railways, CRIS or the Ministry of Railways.`,
  alternates: { canonical: ROUTES.disclaimer },
};

export default function DisclaimerPage() {
  return (
    <ContentPage eyebrow="Disclaimer" title="Disclaimer">
      <ContentSection title="Independent application">
        <p className="rounded-xl border border-line bg-surface-muted p-4 text-base font-medium text-ink">
          {siteConfig.independenceStatement}
        </p>
        <p>
          “Indian Railways”, “CRIS” and related names are used only to describe the service this app helps you
          reach. Their logos, emblems and trademarks are not used and belong to their respective owners.
        </p>
      </ContentSection>

      <ContentSection title="Source of parcel information">
        <p>
          This app does not provide parcel status. All tracking results come from the official portal,{" "}
          <OfficialPortalLink />, which you use directly. We are not responsible for the availability, accuracy or
          timeliness of information on that site.
        </p>
      </ContentSection>

      <ContentSection title="Format checks only">
        <p>
          The PRR check in this app confirms only that a number has 10 digits and is not all zeros. It does not
          confirm that a parcel with that PRR exists, has been booked, or is in transit.
        </p>
      </ContentSection>

      <ContentSection title="General information">
        <p>
          Help content is general guidance based on publicly available information and may become out of date.
          For charges, collection time limits, claims or anything about a specific consignment, contact the parcel
          office at the booking or destination station, or Indian Railways through its official channels.
        </p>
      </ContentSection>
    </ContentPage>
  );
}
