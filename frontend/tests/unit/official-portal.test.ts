import { describe, expect, it, vi } from "vitest";
import { OFFICIAL_PORTAL_URL } from "@/lib/constants/app";
import { isOfficialPortalUrl, openOfficialPortal } from "@/lib/tracking/official-portal";

describe("isOfficialPortalUrl (allow-list)", () => {
  it("accepts only the fixed official portal URL", () => {
    expect(OFFICIAL_PORTAL_URL).toBe("https://parcel.indianrail.gov.in/");
    expect(isOfficialPortalUrl(OFFICIAL_PORTAL_URL)).toBe(true);
    expect(isOfficialPortalUrl("https://parcel.indianrail.gov.in")).toBe(true);
  });

  it.each([
    ["plain http", "http://parcel.indianrail.gov.in/"],
    ["another host", "https://evil.example/"],
    ["lookalike host", "https://parcel.indianrail.gov.in.evil.example/"],
    ["subdomain", "https://www.parcel.indianrail.gov.in/"],
    ["credentials", "https://user:pass@parcel.indianrail.gov.in/"],
    ["undocumented endpoint", "https://parcel.indianrail.gov.in/onlinestatusI.do"],
    ["query string with a PRR", "https://parcel.indianrail.gov.in/?prr=1234567890"],
    ["fragment", "https://parcel.indianrail.gov.in/#1234567890"],
    ["javascript URL", "javascript:alert(1)"],
    ["data URL", "data:text/html,hello"],
    ["relative path", "/redirect?to=https://parcel.indianrail.gov.in/"],
    ["garbage", "not a url"],
  ])("rejects %s", (_label, url) => {
    expect(isOfficialPortalUrl(url)).toBe(false);
  });
});

describe("openOfficialPortal", () => {
  it("opens the fixed URL in a new tab and cuts the opener reference", () => {
    const tab = { opener: {} as unknown };
    const open = vi.fn().mockReturnValue(tab);
    expect(openOfficialPortal({ open })).toBe("opened");
    expect(open).toHaveBeenCalledExactlyOnceWith("https://parcel.indianrail.gov.in/", "_blank");
    expect(tab.opener).toBeNull();
  });

  it("reports a blocked popup when window.open returns null", () => {
    expect(openOfficialPortal({ open: vi.fn().mockReturnValue(null) })).toBe("blocked");
  });

  it("reports blocked when window.open throws", () => {
    const open = vi.fn(() => {
      throw new Error("blocked");
    });
    expect(openOfficialPortal({ open })).toBe("blocked");
  });

  it("still reports opened if the opener property is read-only", () => {
    const tab = Object.defineProperty({}, "opener", {
      set() {
        throw new Error("read-only");
      },
    });
    expect(openOfficialPortal({ open: vi.fn().mockReturnValue(tab) })).toBe("opened");
  });
});
