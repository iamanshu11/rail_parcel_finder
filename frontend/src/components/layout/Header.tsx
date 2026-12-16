import { Logo } from "@/components/layout/Logo";
import { Navigation } from "@/components/layout/Navigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { PRIMARY_NAV } from "@/lib/constants/routes";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-3 md:flex">
          <nav aria-label="Main">
            <Navigation items={PRIMARY_NAV} />
          </nav>
          <ThemeToggle />
        </div>
        <MobileNavigation items={PRIMARY_NAV} />
      </div>
    </header>
  );
}
