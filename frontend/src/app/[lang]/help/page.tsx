import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/common/ContentPage";
import { FaqList } from "@/components/common/FaqList";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { Rich } from "@/components/i18n/Rich";
import { ROUTES } from "@/lib/constants/routes";
import { hasLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/help">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const page = getDictionary(lang).pages.help;
  return pageMetadata(lang, ROUTES.help, page.metaTitle, page.metaDescription);
}

export default async function HelpPage({ params }: PageProps<"/[lang]/help">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const page = dict.pages.help;
  const portal = <OfficialPortalLink srLabel={dict.ui.common.opensNewTab} />;

  return (
    <ContentPage eyebrow={page.eyebrow} title={page.title} intro={<p><Rich text={page.intro} slots={{ portal }} /></p>}>
      <FaqList items={dict.faq} unconfirmedLabel={dict.ui.common.unconfirmedLabel} headingLevel={2} />
      <p className="text-sm text-ink-muted">
        <Rich
          text={page.outro}
          slots={{
            link: (
              <Link href={localePath(lang, ROUTES.home)} className="font-semibold text-accent underline underline-offset-4">
                {page.outroLink}
              </Link>
            ),
          }}
        />
      </p>
    </ContentPage>
  );
}
