import { describe, expect, it, vi } from "vitest";
import { startOfficialHandoff, type HandoffDependencies } from "@/lib/tracking/handoff";
import { copyText } from "@/lib/browser/clipboard";

function deps(overrides: Partial<HandoffDependencies> = {}) {
  const calls: string[] = [];
  const base: HandoffDependencies = {
    copy: vi.fn(async () => {
      calls.push("copy");
      return "copied" as const;
    }),
    openPortal: vi.fn(() => {
      calls.push("open");
      return "opened" as const;
    }),
    saveToHistory: vi.fn(() => {
      calls.push("save");
      return true;
    }),
  };
  return { deps: { ...base, ...overrides }, calls };
}

describe("startOfficialHandoff", () => {
  it("copies, opens the portal and saves for a valid PRR", async () => {
    const { deps: d, calls } = deps();
    const outcome = await startOfficialHandoff("1234567890", d);
    expect(outcome).toEqual({
      ok: true,
      result: { prr: "1234567890", portal: "opened", clipboard: "copied", savedToHistory: true },
    });
    expect(d.copy).toHaveBeenCalledWith("1234567890");
    // Clipboard write starts before the new tab takes focus.
    expect(calls).toEqual(["copy", "open", "save"]);
  });

  it("invalid PRR cannot start a hand-off", async () => {
    const { deps: d } = deps();
    for (const input of ["", "123", "0000000000", "12345abcde", "12345678901"]) {
      const outcome = await startOfficialHandoff(input, d);
      expect(outcome.ok).toBe(false);
    }
    expect(d.copy).not.toHaveBeenCalled();
    expect(d.openPortal).not.toHaveBeenCalled();
    expect(d.saveToHistory).not.toHaveBeenCalled();
  });

  it("reports clipboard failure without stopping the hand-off", async () => {
    const { deps: d } = deps({ copy: vi.fn(async () => "failed" as const) });
    const outcome = await startOfficialHandoff("1234567890", d);
    expect(outcome.ok && outcome.result).toMatchObject({ clipboard: "failed", portal: "opened" });
  });

  it("reports a blocked popup", async () => {
    const { deps: d } = deps({ openPortal: vi.fn(() => "blocked" as const) });
    const outcome = await startOfficialHandoff("1234567890", d);
    expect(outcome.ok && outcome.result).toMatchObject({ portal: "blocked", clipboard: "copied" });
  });
});

describe("copyText", () => {
  it("returns copied on success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    await expect(copyText("1234567890", { writeText })).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith("1234567890");
  });

  it("returns failed when permission is denied", async () => {
    const writeText = vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError"));
    await expect(copyText("1234567890", { writeText })).resolves.toBe("failed");
  });

  it("returns failed when the Clipboard API is missing", async () => {
    await expect(copyText("1234567890", undefined)).resolves.toBe("failed");
  });
});
