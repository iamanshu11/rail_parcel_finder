import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "../globals.css";
import { siteConfig } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme/theme";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES, OG_LOCALE, hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { CLARITY_INIT_SCRIPT, isAnalyticsEnabled } from "@/lib/analytics/clarity";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : DEFAULT_LOCALE;
  const { meta } = getDictionary(locale);
  return {
    metadataBase: siteConfig.url,
    title: { default: meta.homeTitle, template: `%s | ${meta.siteName}` },
    description: meta.description,
    applicationName: meta.siteName,
    openGraph: { type: "website", siteName: meta.siteName, locale: OG_LOCALE[locale], title: meta.siteName, description: meta.description },
    twitter: { card: "summary_large_image", title: meta.siteName, description: meta.description },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  // The proxy only lets supported locales through; fall back defensively.
  const locale = hasLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  // Per-request CSP nonce set by src/proxy.ts. Reading request headers makes
  // every page render dynamically, which nonce-based CSP requires (ADR-0002).
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang={HTML_LANG[locale]} suppressHydrationWarning>
      <head>
        {/*
          Applies the saved theme before first paint. THEME_INIT_SCRIPT is a
          constant with no user data, and it runs only because it carries the
          request's CSP nonce.
        */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* Microsoft Clarity, production only (ADR-0008). Constant loader, nonce-gated like the theme script. */}
        {isAnalyticsEnabled() ? <script nonce={nonce} dangerouslySetInnerHTML={{ __html: CLARITY_INIT_SCRIPT }} /> : null}
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <I18nProvider locale={locale} ui={dict.ui}>
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-brand px-4 py-2 font-semibold text-brand-contrast focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            {dict.ui.common.skipToMain}
          </a>
          <Header locale={locale} dict={dict} />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Footer locale={locale} dict={dict} />
        </I18nProvider>
      </body>
    </html>
  );
}
