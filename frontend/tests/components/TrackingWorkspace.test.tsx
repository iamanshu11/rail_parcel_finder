import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TrackingWorkspace } from "@/components/tracking/TrackingWorkspace";
import { STORAGE_KEYS } from "@/lib/constants/app";
import { renderWithI18n } from "../utils/render";

const PORTAL = "https://parcel.indianrail.gov.in/";

function setClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
}

function setup(writeText: (text: string) => Promise<void> = vi.fn().mockResolvedValue(undefined)) {
  const user = userEvent.setup();
  // user-event installs its own clipboard stub; replace it after setup.
  setClipboard(writeText);
  renderWithI18n(<TrackingWorkspace />);
  const input = screen.getByRole("textbox", { name: "PRR number" });
  const submit = screen.getByRole("button", { name: /track on official portal/i });
  return { user, input, submit };
}

let openSpy: ReturnType<typeof vi.fn>;
let fetchSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  openSpy = vi.fn().mockReturnValue({ opener: window });
  vi.stubGlobal("open", openSpy);
  fetchSpy = vi.fn();
  vi.stubGlobal("fetch", fetchSpy);
});

const panel = () => screen.findByRole("region", { name: /continue on the official portal/i });

describe("PRR form validation", () => {
  it("removes letters as they are typed and explains why", async () => {
    const { user, input } = setup();
    await user.type(input, "12ab34");
    expect(input).toHaveValue("1234");
    expect(screen.getByText(/only digits 0–9 are allowed/i)).toBeInTheDocument();
  });

  it("shows a digit counter", async () => {
    const { user, input } = setup();
    await user.type(input, "12345");
    expect(screen.getByText("5/10 digits")).toBeInTheDocument();
  });

  it("flags an over-long PRR immediately", async () => {
    const { user, input } = setup();
    await user.type(input, "12345678901");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/this one is too long/i)).toBeInTheDocument();
  });

  it("does not nag about a short PRR until submit, then blocks it", async () => {
    const { user, input, submit } = setup();
    await user.type(input, "12345");
    expect(screen.queryByText(/too short/i)).not.toBeInTheDocument();
    await user.click(submit);
    expect(screen.getByText(/too short/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("rejects empty and all-zero submissions", async () => {
    const { user, input, submit } = setup();
    await user.click(submit);
    expect(screen.getByText(/enter your 10-digit prr/i)).toBeInTheDocument();
    await user.type(input, "0000000000");
    expect(screen.getByText(/cannot be all zeros/i)).toBeInTheDocument();
    await user.click(submit);
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("links the error message to the input for screen readers", async () => {
    const { user, input, submit } = setup();
    await user.click(submit);
    const describedBy = input.getAttribute("aria-describedby")!.split(" ");
    const error = screen.getByText(/enter your 10-digit prr/i).closest("p")!;
    expect(describedBy).toContain(error.id);
  });

  it("clears the field with the clear button", async () => {
    const { user, input } = setup();
    await user.type(input, "123");
    await user.click(screen.getByRole("button", { name: /clear prr number/i }));
    expect(input).toHaveValue("");
  });
});

describe("official portal hand-off", () => {
  it("opens only the fixed official URL and copies the PRR", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const { user, input, submit } = setup(writeText);
    await user.type(input, "1234567890");
    await user.click(submit);

    expect(openSpy).toHaveBeenCalledExactlyOnceWith(PORTAL, "_blank");
    expect(writeText).toHaveBeenCalledWith("1234567890");
    const status = await panel();
    expect(within(status).getByText(/opened in a new tab/i)).toBeInTheDocument();
    expect(within(status).getByText(/copied to your clipboard/i)).toBeInTheDocument();
  });

  it("submits with the Enter key", async () => {
    const { user, input } = setup();
    await user.type(input, "1234567890{Enter}");
    expect(openSpy).toHaveBeenCalledTimes(1);
  });

  it("handles clipboard failure with a manual copy option", async () => {
    const { user, input, submit } = setup(vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")));
    await user.type(input, "1234567890");
    await user.click(submit);
    const status = await panel();
    expect(within(status).getByText(/couldn’t copy automatically/i)).toBeInTheDocument();
    expect(within(status).getByRole("button", { name: /copy prr/i })).toBeInTheDocument();
  });

  it("handles a blocked popup with a safe fallback link", async () => {
    openSpy.mockReturnValue(null);
    const { user, input, submit } = setup();
    await user.type(input, "1234567890");
    await user.click(submit);
    const status = await panel();
    expect(within(status).getByText(/browser blocked the new tab/i)).toBeInTheDocument();
    const link = within(status).getByRole("link", { name: /open official portal/i });
    expect(link).toHaveAttribute("href", PORTAL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("announces the outcome in a live region", async () => {
    const { user, input, submit } = setup();
    await user.type(input, "1234567890");
    await user.click(submit);
    await waitFor(() =>
      expect(screen.getByTestId("handoff-announcer")).toHaveTextContent(/official parcel portal opened.*1234567890 copied/i),
    );
  });

  it("never makes a network request", async () => {
    const { user, input, submit } = setup();
    await user.type(input, "1234567890");
    await user.click(submit);
    await panel();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("search history", () => {
  it("shows the empty state and saves nothing until history is turned on", async () => {
    const { user, input, submit } = setup();
    expect(await screen.findByText(/no saved searches/i)).toBeInTheDocument();
    await user.type(input, "1234567890");
    await user.click(submit);
    expect(await screen.findByText(/not saved to history/i)).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.history)).toBeNull();
  });

  it("saves, reuses, removes and clears entries when enabled", async () => {
    const { user, input, submit } = setup();
    await user.click(screen.getByRole("checkbox", { name: /remember my searches/i }));
    await user.type(input, "1234567890");
    await user.click(submit);
    await user.clear(input);
    await user.type(input, "2222222222");
    await user.click(submit);

    const list = screen.getByRole("list", { name: /saved prr numbers/i });
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("2222222222"),
      expect.stringContaining("1234567890"),
    ]);
    // Nothing but the PRR and a timestamp is stored.
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history)!);
    expect(Object.keys(stored.entries[0]).sort()).toEqual(["prr", "searchedAt"]);

    // Reuse an older entry: it opens the portal again and moves to the top.
    openSpy.mockClear();
    await user.click(screen.getByRole("button", { name: /^Track again\s*PRR 1234567890 on the official portal$/ }));
    expect(openSpy).toHaveBeenCalledExactlyOnceWith(PORTAL, "_blank");
    expect(input).toHaveValue("1234567890");
    expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("1234567890");

    await user.click(screen.getByRole("button", { name: "Remove PRR 2222222222 from history" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: /clear all/i }));
    const dialog = screen.getByRole("dialog", { name: /clear search history/i });
    await user.click(within(dialog).getByRole("button", { name: /clear history/i }));
    expect(await screen.findByText(/no saved searches/i)).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.history)).toBeNull();
  });

  it("does not store duplicates", async () => {
    const { user, input, submit } = setup();
    await user.click(screen.getByRole("checkbox", { name: /remember my searches/i }));
    await user.type(input, "1234567890");
    await user.click(submit);
    await user.click(submit);
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history)!);
    expect(stored.entries).toHaveLength(1);
  });

  it("recovers from corrupted stored history", async () => {
    window.localStorage.setItem(STORAGE_KEYS.history, "{corrupt");
    setup();
    expect(await screen.findByText(/no saved searches/i)).toBeInTheDocument();
  });
});
