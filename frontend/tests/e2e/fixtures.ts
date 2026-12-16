import { test as base, expect, type Request } from "@playwright/test";

export const PORTAL_URL = "https://parcel.indianrail.gov.in/";
export const SAMPLE_PRR = "1234567890"; // Synthetic: format-valid, not a real consignment.

interface Fixtures {
  /**
   * Always on, even when a test doesn't ask for it: answers the railway
   * domain with a local stub and blocks every other off-machine request, so
   * no test can ever reach the real portal or the internet. (Before this
   * was automatic, tests without `requests` opened the real portal, which
   * hung on CI runners outside India.)
   */
  externalNetworkStub: null;
  /** Every request made by the browser context during the test. */
  requests: Request[];
  /** Console errors and uncaught page errors (including CSP violations). */
  consoleErrors: string[];
}

/**
 * Base test that:
 * - (automatically, for every test) answers the railway domain with a local
 *   stub and blocks all other external requests;
 * - records all requests and console errors for assertions.
 */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export const test = base.extend<Fixtures>({
  externalNetworkStub: [
    async ({ context }, provide) => {
      await context.route(
        (url) => url.protocol.startsWith("http") && !LOCAL_HOSTS.has(url.hostname),
        (route) =>
          new URL(route.request().url()).hostname === "parcel.indianrail.gov.in"
            ? route.fulfill({
                status: 200,
                contentType: "text/html",
                body: "<!doctype html><title>Stub of the official portal</title><h1>Stub</h1>",
              })
            : route.abort("blockedbyclient"),
      );
      await provide(null);
    },
    { scope: "test", auto: true },
  ],
  requests: async ({ context }, provide) => {
    const requests: Request[] = [];
    context.on("request", (request) => requests.push(request));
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
