// Fixture for the nightly journeys: the built app served by `vite preview`
// (see config/playwright.journeys.config.ts), a fixed first-run state, and
// web fonts blocked so text renders in the installed fallback font.
import { URL } from "node:url";
import type { Page } from "@playwright/test";
import { test as base, expect } from "@playwright/test";

export { expect };
export { step } from "./journey";

export const test = base.extend({
  page: async ({ page }, runFixture, testInfo) => {
    // The first-run tutorial would sit on top of the game controls.
    await page.addInitScript(() => {
      window.localStorage.setItem("darkmoon-tutorial-complete", "true");
    });
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
      route.abort(),
    );
    const diagnostics: string[] = [];
    // Avoid collecting console arguments, request headers, query strings or bodies.
    const note = (line: string) => {
      if (diagnostics.length < 100) diagnostics.push(line);
    };
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const { lineNumber, columnNumber } = msg.location();
        note(`console error at line ${lineNumber}, column ${columnNumber}`);
      }
    });
    page.on("pageerror", (error) => note(`uncaught ${error.name}`));
    page.on("requestfailed", (request) => {
      const scope =
        new URL(request.url()).origin ===
        new URL(testInfo.project.use.baseURL!).origin
          ? "app"
          : "external";
      note(
        `${request.method()} ${scope} ${request.resourceType()}: ${request.failure()?.errorText ?? "failed"}`,
      );
    });
    await runFixture(page);
    if (testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach("browser-diagnostics", {
        body:
          diagnostics.join("\n") ||
          "No console, page or request errors observed.",
        contentType: "text/plain",
      });
    }
  },
});

/** Collect uncaught page errors; the journey asserts the list is empty at the end. */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${e.message}\n${e.stack ?? ""}`));
  return errors;
}

/** Let fonts and CSS transitions finish before a baseline. */
export async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}
