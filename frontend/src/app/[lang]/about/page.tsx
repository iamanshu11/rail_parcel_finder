import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage, ContentSections } from "@/components/common/ContentPage";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { ROUTES } from "@/lib/constants/routes";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const page = getDictionary(lang).pages.about;
  return pageMetadata(lang, ROUTES.about, page.metaTitle, page.metaDescription);
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const page = dict.pages.about;

  return (
    <ContentPage eyebrow={page.eyebrow} title={page.title} intro={<p>{page.intro}</p>}>
      <ContentSections sections={page.sections} slots={{ portal: <OfficialPortalLink srLabel={dict.ui.common.opensNewTab} /> }} />
    </ContentPage>
  );
}
