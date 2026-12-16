import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage, ContentSections } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { ROUTES } from "@/lib/constants/routes";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const page = getDictionary(lang).pages.privacy;
  return pageMetadata(lang, ROUTES.privacy, page.metaTitle, page.metaDescription);
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const page = dict.pages.privacy;

  return (
    <ContentPage eyebrow={page.eyebrow} title={page.title} intro={<p>{page.intro}</p>}>
      <ContentSections sections={page.sections} slots={{ portal: <OfficialPortalLink srLabel={dict.ui.common.opensNewTab} /> }} />
    </ContentPage>
  );
}
