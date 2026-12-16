import Link from "next/link";
import { siteConfig } from "@/config/site";
import { FOOTER_NAV } from "@/lib/constants/routes";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface-muted">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-semibold text-ink">{siteConfig.name}</p>
          <p className="mt-2 max-w-prose text-sm text-ink-muted">{siteConfig.independenceStatement}</p>
          <p className="mt-3 text-sm text-ink-muted">
            Parcel status comes only from the official portal: <OfficialPortalLink />
          </p>
        </div>
        <nav aria-label="Footer" className="md:justify-self-end">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {FOOTER_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-ink-muted underline-offset-4 hover:text-ink hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink-muted sm:px-6">
          No account, no tracking cookies, no analytics. Search history stays on your device.
        </p>
      </div>
    </footer>
  );
}
