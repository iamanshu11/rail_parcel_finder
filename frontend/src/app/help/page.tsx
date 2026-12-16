import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/common/ContentPage";
import { FaqList } from "@/components/common/FaqList";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description:
    "What a PRR number is, where to find it, how it differs from a PNR, and how to check an Indian Railways parcel on the official portal.",
  alternates: { canonical: ROUTES.help },
};

export default function HelpPage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Help & frequently asked questions"
      intro={
        <p>
          Answers about PRR numbers and checking parcel status. Parcel status itself is only available on the
          official portal, <OfficialPortalLink />.
        </p>
      }
    >
      <FaqList items={FAQ_ITEMS} headingLevel={2} />
      <p className="text-sm text-ink-muted">
        Answers marked “Please confirm with Indian Railways” could not be verified against an official source.
        Rules and charges can change; the parcel office at your booking or destination station has the final word.
        Ready to look up a parcel?{" "}
        <Link href={ROUTES.home} className="font-semibold text-accent underline underline-offset-4">
          Enter your PRR
        </Link>
        .
      </p>
    </ContentPage>
  );
}
