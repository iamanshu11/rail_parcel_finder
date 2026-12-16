import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { OfficialPortalLink } from "@/components/common/OfficialPortalLink";
import { FaqList } from "@/components/common/FaqList";
import { PRIMARY_NAV } from "@/lib/constants/routes";
import { STORAGE_KEYS } from "@/lib/constants/app";
import { FAQ_ITEMS } from "@/lib/content/faq";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("ThemeToggle", () => {
  it("switches theme, applies it to <html> and remembers it", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const dark = screen.getByRole("button", { name: "Use dark theme" });
    await user.click(dark);
    expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("dark");

    await user.click(screen.getByRole("button", { name: "Use light theme" }));
    expect(document.documentElement).not.toHaveClass("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("light");
  });

  it("is keyboard operable", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Use dark theme" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(document.documentElement).toHaveClass("dark");
  });
});

describe("MobileNavigation", () => {
  it("opens and closes with the button and with Escape", async () => {
    const user = userEvent.setup();
    render(<MobileNavigation items={PRIMARY_NAV} />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const nav = screen.getByRole("navigation", { name: "Mobile" });
    expect(nav).toBeVisible();
    expect(screen.getByRole("link", { name: "Track" })).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

describe("OfficialPortalLink", () => {
  it("always points at the official portal with safe attributes", () => {
    render(<OfficialPortalLink />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://parcel.indianrail.gov.in/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAccessibleName(/opens in a new tab/i);
  });
});

describe("FaqList", () => {
  it("renders every question as an accessible disclosure and labels unconfirmed answers", () => {
    const { container } = render(<FaqList items={FAQ_ITEMS} />);
    expect(container.querySelectorAll("details")).toHaveLength(FAQ_ITEMS.length);
    expect(screen.getByRole("heading", { name: "What is the difference between PRR and PNR?" })).toBeInTheDocument();
    expect(screen.getAllByText(/please confirm with indian railways/i).length).toBe(
      FAQ_ITEMS.filter((item) => item.unconfirmed).length,
    );
  });
});
