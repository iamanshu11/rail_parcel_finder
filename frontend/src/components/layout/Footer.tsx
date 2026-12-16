import Link from "next/link";
import { FOOTER_NAV } from "@/lib/constants/routes";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { Rich } from "@/components/i18n/Rich";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { ui } = dict;
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-line bg-surface-muted">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-amber via-saffron to-teal" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-lg font-bold text-ink">{dict.meta.siteName}</p>
          <p className="mt-2 max-w-prose text-sm text-ink-muted">{ui.common.independenceStatement}</p>
          <p className="mt-3 text-sm text-ink-muted">
            <Rich text={dict.footer.statusFrom} slots={{ portal: <OfficialPortalLink srLabel={ui.common.opensNewTab} /> }} />
          </p>
        </div>
        <nav aria-label={ui.nav.footerLabel} className="md:justify-self-end">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {FOOTER_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={localePath(locale, item.href)}
                  className="text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  {ui.nav[item.labelKey]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink-muted sm:px-6">{dict.footer.noTracking}</p>
      </div>
    </footer>
  );
}
