import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage, ContentSections } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { ROUTES } from "@/lib/constants/routes";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/disclaimer">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const page = getDictionary(lang).pages.disclaimer;
  return pageMetadata(lang, ROUTES.disclaimer, page.metaTitle, page.metaDescription);
}

export default async function DisclaimerPage({ params }: PageProps<"/[lang]/disclaimer">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const page = dict.pages.disclaimer;

  return (
    <ContentPage eyebrow={page.eyebrow} title={page.title}>
      <ContentSections sections={page.sections} slots={{ portal: <OfficialPortalLink srLabel={dict.ui.common.opensNewTab} /> }} />
    </ContentPage>
  );
}
