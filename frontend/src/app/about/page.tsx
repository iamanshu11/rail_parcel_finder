import type { Metadata } from "next";
import { ContentPage, ContentSection } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "About",
  description: `Why ${siteConfig.name} exists, who it is for, and how it helps you reach the official Indian Railways parcel tracking facility.`,
  alternates: { canonical: ROUTES.about },
};

export default function AboutPage() {
  return (
    <ContentPage
      eyebrow="About"
      title={`About ${siteConfig.name}`}
      intro={<p>A small, privacy-first helper for checking an Indian Railways parcel with its PRR number.</p>}
    >
      <ContentSection title="Purpose">
        <p>
          Checking a railway parcel means finding the 10-digit PRR on a paper receipt, opening the right website and
          typing the number correctly. This app makes that quicker on any device: it checks the number’s format,
          copies it for you and opens the official tracking portal in one step.
        </p>
      </ContentSection>

      <ContentSection title="Who it is for">
        <ul>
          <li>People who have booked a parcel or luggage consignment and want to check on it.</li>
          <li>Receivers who have been given a PRR by the sender.</li>
          <li>Small businesses that send goods by rail and check several PRRs, using the on-device history.</li>
        </ul>
      </ContentSection>

      <ContentSection title="How it helps">
        <p>
          The lookup itself always happens on <OfficialPortalLink />, where you answer the portal’s security
          question and see the status Indian Railways provides. We do not fetch, store or display parcel status,
          and we never place your PRR in a link or send it to a server.
        </p>
      </ContentSection>

      <ContentSection title="Independent status">
        <p>
          <strong>{siteConfig.independenceStatement}</strong>
        </p>
        <p>
          There is no partnership or official arrangement with Indian Railways. Railway names are used only to
          describe what the app helps with, and no official logos or emblems are used.
        </p>
      </ContentSection>

      <ContentSection title="What may come next">
        <p>
          If Indian Railways approves official data access for independent apps, a future version may show parcel
          status here. Until then, the official portal remains the only source of parcel information.
        </p>
      </ContentSection>
    </ContentPage>
  );
}
