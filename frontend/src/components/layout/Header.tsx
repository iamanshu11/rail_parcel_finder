import { Logo } from "@/components/layout/Logo";
import { Navigation } from "@/components/layout/Navigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { PRIMARY_NAV } from "@/lib/constants/routes";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-surface/80 backdrop-blur-xl supports-[backdrop-filter]:bg-surface/70">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo locale={locale} name={dict.meta.shortName} tagline={dict.ui.common.logoTagline} />
        <div className="hidden items-center gap-3 md:flex">
          <nav aria-label={dict.ui.nav.mainLabel}>
            <Navigation items={PRIMARY_NAV} />
          </nav>
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
        <MobileNavigation items={PRIMARY_NAV} />
      </div>
    </header>
  );
}
