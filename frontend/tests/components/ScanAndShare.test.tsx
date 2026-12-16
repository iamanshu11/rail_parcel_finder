import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TrackingWorkspace } from "@/components/tracking/TrackingWorkspace";
import { renderWithI18n } from "../utils/render";

// The OCR engine is replaced with a fake: these tests cover the UI flow.
// Real on-device recognition is exercised by the Playwright suite.
const recognizeReceipt = vi.fn();
vi.mock("@/lib/scan/ocr", () => ({
  recognizeReceipt: (...args: unknown[]) => recognizeReceipt(...args),
}));

let openSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  openSpy = vi.fn().mockReturnValue({ opener: window });
  vi.stubGlobal("open", openSpy);
  vi.stubGlobal("fetch", vi.fn());
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:receipt") });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
});

function receipt(name = "receipt.jpg", type = "image/jpeg") {
  return new File(["fake"], name, { type });
}

async function openScanner() {
  const user = userEvent.setup({ applyAccept: false });
  renderWithI18n(<TrackingWorkspace />);
  await user.click(screen.getByRole("button", { name: "Scan receipt" }));
  const dialog = screen.getByRole("dialog", { name: "Scan your receipt" });
  const [cameraInput, fileInput] = dialog.querySelectorAll<HTMLInputElement>('input[type="file"]');
  return { user, dialog, cameraInput: cameraInput!, fileInput: fileInput! };
}

describe("receipt scanning", () => {
  it("offers camera capture and gallery upload, image files only", async () => {
    const { dialog, cameraInput, fileInput } = await openScanner();
    expect(within(dialog).getByRole("button", { name: "Take photo" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Choose image" })).toBeInTheDocument();
    expect(cameraInput).toHaveAttribute("capture", "environment");
    expect(cameraInput).toHaveAttribute("accept", "image/*");
    expect(fileInput).not.toHaveAttribute("capture");
    expect(within(dialog).getByText(/never uploaded/i)).toBeInTheDocument();
  });

  it("lists candidates, fills the chosen PRR and never submits by itself", async () => {
    recognizeReceipt.mockImplementation(async (_file, onProgress) => {
      onProgress({ phase: "reading", progress: 0.5 });
      return "Mob: 9876543210\nPRR No 1234567890";
    });
    const { user, dialog, fileInput } = await openScanner();
    await user.upload(fileInput, receipt());

    const pick = await within(dialog).findByRole("button", { name: /^Use 1234567890/ });
    expect(within(dialog).getByText(/found 2 possible PRRs/i)).toBeInTheDocument();
    expect(within(dialog).getByText("Next to “PRR”")).toBeInTheDocument();
    expect(within(dialog).getByText("May be a phone number")).toBeInTheDocument();
    // Labelled number is offered first.
    const options = within(dialog).getAllByRole("button", { name: /^Use / });
    expect(options[0]).toHaveAccessibleName(/^Use 1234567890/);

    await user.click(pick);
    expect(screen.getByRole("textbox", { name: "PRR number" })).toHaveValue("1234567890");
    expect(screen.getByTestId("handoff-announcer")).toHaveTextContent(/filled in from your receipt/i);
    expect(openSpy).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("explains when no number is found", async () => {
    recognizeReceipt.mockResolvedValue("INDIAN RAILWAYS PARCEL\nWeight 12 kg");
    const { user, dialog, fileInput } = await openScanner();
    await user.upload(fileInput, receipt());
    expect(await within(dialog).findByText(/couldn’t find a 10-digit number/i)).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Try another photo" })).toBeInTheDocument();
  });

  it("handles recognition errors and non-image files", async () => {
    recognizeReceipt.mockRejectedValue(new Error("boom"));
    const { user, dialog, fileInput } = await openScanner();
    await user.upload(fileInput, receipt());
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(/couldn’t be read/i);

    recognizeReceipt.mockClear();
    await user.upload(fileInput, receipt("notes.pdf", "application/pdf"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(/isn’t an image/i);
    expect(recognizeReceipt).not.toHaveBeenCalled();
  });

  it("releases the photo when the dialog closes", async () => {
    recognizeReceipt.mockResolvedValue("PRR 1234567890");
    const { user, dialog, fileInput } = await openScanner();
    await user.upload(fileInput, receipt());
    await within(dialog).findByRole("button", { name: /^Use 1234567890/ });
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:receipt");
  });
});

describe("sharing", () => {
  it("shares the PRR from the hand-off panel through the share sheet", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    renderWithI18n(<TrackingWorkspace />);
    await user.type(screen.getByRole("textbox", { name: "PRR number" }), "1234567890{Enter}");

    const panel = await screen.findByRole("region", { name: /continue on the official portal/i });
    await user.click(within(panel).getByRole("button", { name: "Share" }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining("1234567890") }));
    expect(await within(panel).findByText("Shared.")).toBeInTheDocument();
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "canShare");
  });
});

describe("Hindi", () => {
  it("renders the form, errors and hand-off in Hindi", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    renderWithI18n(<TrackingWorkspace />, "hi");
    const input = screen.getByRole("textbox", { name: "PRR नंबर" });
    await user.click(screen.getByRole("button", { name: "आधिकारिक पोर्टल पर ट्रैक करें" }));
    expect(screen.getByText("अपना 10 अंकों का PRR नंबर डालें।")).toBeInTheDocument();

    await user.type(input, "1234567890{Enter}");
    expect(await screen.findByRole("region", { name: "आधिकारिक पोर्टल पर आगे बढ़ें" })).toBeInTheDocument();
    expect(openSpy).toHaveBeenCalledWith("https://parcel.indianrail.gov.in/", "_blank");
  });
});
