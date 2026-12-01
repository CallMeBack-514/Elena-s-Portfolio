// Invariant (spec: external-resources): on load, pages fetch nothing from
// other origins. Fonts, styles and scripts come from the site itself.
// Plain outbound links (<a href>) are not requests and are not restricted.
import { expect, test } from "@playwright/test";
import { builtPages } from "../support/pages";

// Adding an origin here is a deliberate decision, made in a spec. Never add
// one to get a build green. Balados' Episode embeds and Radio's Appearance
// embeds (specs: balados-section, radio-section) stay out of this list on
// purpose: each one loads only once a Visitor opens it, never on page
// load, so this list stays empty.
const ALLOWED_ORIGINS: readonly string[] = [];

for (const colorScheme of ["light", "dark"] as const) {
  test(`pages load nothing from other origins (${colorScheme})`, async ({ browser, baseURL }) => {
    // Walks every built page to networkidle; the default 30s stopped being
    // enough once the Sections filled up with real images and media.
    test.setTimeout(180_000);
    const own = new URL(baseURL!).origin;
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    const foreign: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol === "data:" || url.protocol === "blob:") return;
      if (url.origin !== own && !ALLOWED_ORIGINS.includes(url.origin)) {
        foreign.push(`${page.url()} → ${request.url()}`);
      }
    });
    for (const path of builtPages()) {
      await page.goto(path, { waitUntil: "networkidle" });
    }
    await context.close();
    expect(foreign).toEqual([]);
  });
}
