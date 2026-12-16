export const ROUTES = {
  home: "/",
  help: "/help",
  about: "/about",
  privacy: "/privacy",
  disclaimer: "/disclaimer",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export interface NavItem {
  href: AppRoute;
  label: string;
}

/** Primary navigation shown in the header. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: ROUTES.home, label: "Track" },
  { href: ROUTES.help, label: "Help & FAQ" },
  { href: ROUTES.about, label: "About" },
];

/** Secondary links shown in the footer. */
export const FOOTER_NAV: readonly NavItem[] = [
  { href: ROUTES.help, label: "Help & FAQ" },
  { href: ROUTES.about, label: "About" },
  { href: ROUTES.privacy, label: "Privacy" },
  { href: ROUTES.disclaimer, label: "Disclaimer" },
];
