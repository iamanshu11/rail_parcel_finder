import { test as base, expect, type Request } from "@playwright/test";

export const PORTAL_URL = "https://parcel.indianrail.gov.in/";
export const SAMPLE_PRR = "1234567890"; // Synthetic: format-valid, not a real consignment.

interface Fixtures {
  /** Every request made by the browser context during the test. */
  requests: Request[];
  /** Console errors and uncaught page errors (including CSP violations). */
  consoleErrors: string[];
}

/**
 * Base test that:
 * - answers any request to the railway domain with a local stub, so tests
 *   never touch the real portal;
 * - records all requests and console errors for assertions.
 */
export const test = base.extend<Fixtures>({
  requests: async ({ context }, provide) => {
    const requests: Request[] = [];
    context.on("request", (request) => requests.push(request));
    await context.route("https://parcel.indianrail.gov.in/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><title>Stub of the official portal</title><h1>Stub</h1>",
      }),
    );
    await provide(requests);
  },
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await provide(errors);
  },
});

export { expect };
