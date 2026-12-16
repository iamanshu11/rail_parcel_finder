export const ROUTES = {
  home: "/",
  help: "/help",
  about: "/about",
  privacy: "/privacy",
  disclaimer: "/disclaimer",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** Keys into the `nav` section of the UI dictionary. */
export type NavLabelKey = "track" | "help" | "about" | "privacy" | "disclaimer";

export interface NavItem {
  /** Route without the locale prefix; components add it with localePath(). */
  href: AppRoute;
  labelKey: NavLabelKey;
}

/** Primary navigation shown in the header. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: ROUTES.home, labelKey: "track" },
  { href: ROUTES.help, labelKey: "help" },
  { href: ROUTES.about, labelKey: "about" },
];

/** Secondary links shown in the footer. */
export const FOOTER_NAV: readonly NavItem[] = [
  { href: ROUTES.help, labelKey: "help" },
  { href: ROUTES.about, labelKey: "about" },
  { href: ROUTES.privacy, labelKey: "privacy" },
  { href: ROUTES.disclaimer, labelKey: "disclaimer" },
];
