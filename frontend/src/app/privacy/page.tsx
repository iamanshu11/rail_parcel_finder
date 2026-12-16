import type { Metadata } from "next";
import { ContentPage, ContentSection } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { HISTORY_LIMIT } from "@/lib/constants/app";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What information the parcel tracker processes, how on-device PRR history works, and how to delete it.",
  alternates: { canonical: ROUTES.privacy },
};

export default function PrivacyPage() {
  return (
    <ContentPage
      eyebrow="Privacy"
      title="Privacy"
      intro={<p>We have no accounts, no analytics and no server-side storage. Here is exactly what happens.</p>}
    >
      <ContentSection title="Information processed">
        <ul>
          <li>
            <strong>Your PRR number</strong>, while you type it, to check its format. This happens in your browser.
          </li>
          <li>
            <strong>Your preferences</strong>: colour theme and whether to remember searches, stored in your browser.
          </li>
          <li>
            <strong>Standard web server logs</strong> kept by the hosting provider when your browser loads our pages
            (such as IP address, time and page requested). Our pages never include your PRR in their address, so it
            does not appear in these logs.
          </li>
        </ul>
        <p>We do not ask for, collect or store names, phone numbers, addresses, payment details or ID documents.</p>
      </ContentSection>

      <ContentSection title="On-device search history">
        <p>
          History is <strong>off until you turn it on</strong> with “Remember my searches on this device”. When it
          is on, each PRR you track is saved with the date and time of the search, up to the {HISTORY_LIMIT} most
          recent. It is stored in your browser’s Local Storage and is never sent to our server or anyone else.
        </p>
        <p>
          Local Storage is not encrypted secure storage. Anyone who can use this browser profile, and any script
          running on this website, could read it. Don’t turn history on in a shared or public browser.
        </p>
      </ContentSection>

      <ContentSection title="Deleting your data">
        <ul>
          <li>Remove a single PRR with its delete button in “Recent searches”.</li>
          <li>Remove everything with “Clear all”.</li>
          <li>Turn off “Remember my searches” to stop saving new PRRs.</li>
          <li>Clearing this site’s data in your browser settings also removes history and preferences.</li>
        </ul>
      </ContentSection>

      <ContentSection title="Cookies and tracking">
        <p>
          This site sets no cookies and uses no analytics, advertising or third-party scripts. Your PRR is never
          sent to analytics or advertising services.
        </p>
      </ContentSection>

      <ContentSection title="When you open the official railway portal">
        <p>
          The “Track on official portal” button opens <OfficialPortalLink /> in a new tab. Our site asks your browser
          not to send a referrer, and we do not pass your PRR in the link: you paste it yourself. From that point
          you are on a website run by Indian Railways, and what it collects and how it handles it is governed by
          that site’s own policies, not ours. We cannot see what you enter there or the results it shows.
        </p>
      </ContentSection>

      <ContentSection title="Changes and contact">
        <p>
          If this app ever starts processing more information, for example to support official status updates,
          this page will be updated before that change goes live. Questions about privacy can be raised through the
          project’s repository.
        </p>
      </ContentSection>
    </ContentPage>
  );
}
