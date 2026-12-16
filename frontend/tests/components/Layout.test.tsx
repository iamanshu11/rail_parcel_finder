import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { FaqList } from "@/components/common/FaqList";
import { PRIMARY_NAV } from "@/lib/constants/routes";
import { STORAGE_KEYS } from "@/lib/constants/app";
import { en } from "@/lib/i18n/dictionaries/en";
import { renderWithI18n } from "../utils/render";

const pathname = vi.hoisted(() => ({ current: "/en" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

beforeEach(() => {
  pathname.current = "/en";
});

describe("ThemeToggle", () => {
  it("switches theme, applies it to <html> and remembers it", async () => {
    const user = userEvent.setup();
    renderWithI18n(<ThemeToggle />);
    const dark = screen.getByRole("button", { name: "Use dark theme" });
    await user.click(dark);
    expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("dark");

    await user.click(screen.getByRole("button", { name: "Use light theme" }));
    expect(document.documentElement).not.toHaveClass("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("light");
  });

  it("is keyboard operable and translated", async () => {
    const user = userEvent.setup();
    renderWithI18n(<ThemeToggle />, "hi");
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "डार्क थीम इस्तेमाल करें" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(document.documentElement).toHaveClass("dark");
  });
});

describe("LanguageSwitcher", () => {
  it("links to the same page in each language and marks the current one", () => {
    pathname.current = "/en/help";
    renderWithI18n(<LanguageSwitcher />);
    expect(screen.getByRole("link", { name: /^EN\s*English$/ })).toHaveAttribute("aria-current", "true");
    const hindi = screen.getByRole("link", { name: /^हिं\s*Switch to हिन्दी$/ });
    expect(hindi).toHaveAttribute("href", "/hi/help");
    expect(hindi).toHaveAttribute("lang", "hi");
  });
});

describe("MobileNavigation", () => {
  it("opens and closes with the button and with Escape", async () => {
    const user = userEvent.setup();
    renderWithI18n(<MobileNavigation items={PRIMARY_NAV} />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Track" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Track" })).toHaveAttribute("href", "/en");

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("uses locale-prefixed links in Hindi", async () => {
    pathname.current = "/hi/help";
    const user = userEvent.setup();
    renderWithI18n(<MobileNavigation items={PRIMARY_NAV} />, "hi");
    await user.click(screen.getByRole("button", { name: "मेन्यू" }));
    expect(screen.getByRole("link", { name: "सहायता और FAQ" })).toHaveAttribute("href", "/hi/help");
    expect(screen.getByRole("link", { name: "सहायता और FAQ" })).toHaveAttribute("aria-current", "page");
  });
});

describe("OfficialPortalLink", () => {
  it("always points at the official portal with safe attributes", () => {
    render(<OfficialPortalLink srLabel={en.ui.common.opensNewTab} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://parcel.indianrail.gov.in/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAccessibleName(/opens in a new tab/i);
  });
});

describe("FaqList", () => {
  it("renders every question as an accessible disclosure and labels unconfirmed answers", () => {
    const { container } = render(<FaqList items={en.faq} unconfirmedLabel={en.ui.common.unconfirmedLabel} />);
    expect(container.querySelectorAll("details")).toHaveLength(en.faq.length);
    expect(screen.getByRole("heading", { name: "What is the difference between PRR and PNR?" })).toBeInTheDocument();
    expect(screen.getAllByText(/please confirm with indian railways/i).length).toBe(en.faq.filter((item) => item.unconfirmed).length);
  });
});
