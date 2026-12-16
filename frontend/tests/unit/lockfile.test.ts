import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * npm sometimes rewrites package-lock.json without the platform-specific
 * Rolldown bindings (npm/cli#4828), most often after `npm install <pkg>`.
 * Vitest then can't start on other machines or in CI. Fix: delete
 * node_modules and package-lock.json, then run `npm install`.
 */
describe("package-lock.json", () => {
  it("records Rolldown's native binding for every platform we develop and test on", () => {
    const lock = JSON.parse(readFileSync(join(__dirname, "..", "..", "package-lock.json"), "utf8"));
    for (const platform of ["darwin-arm64", "darwin-x64", "linux-x64-gnu", "win32-x64-msvc"]) {
      expect(Object.keys(lock.packages), platform).toContain(`node_modules/@rolldown/binding-${platform}`);
    }
  });
});
