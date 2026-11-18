// Invariant: zero automatically detectable accessibility violations on every
// built page, in every Language, in both themes (spec: site-theme).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { builtPages, ROOT } from "../support/pages";

// The bare address redirects as soon as it loads. axe needs JavaScript, so
// serve that page without its redirect script: that audits the loading
// screen a Visitor sees while (or if) the redirect does not happen. The
// no-JavaScript chooser is audited separately below.
async function stayOnRoot(page: Page) {
  await page.route(/\/$/, async (route) => {
    if (new URL(route.request().url()).pathname !== ROOT) return route.continue();
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script type="module">[\s\S]*?<\/script>/g, "");
    await route.fulfill({ response, body: html });
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`every page has no accessibility violations (${colorScheme})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await stayOnRoot(page);
    for (const path of builtPages()) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      expect.soft(results.violations, `${path} (${colorScheme})`).toEqual([]);
    }
    await context.close();
  });
}

// The bare address as a Visitor without JavaScript sees it: the plain
// language chooser. axe itself needs JavaScript, so the page is served with
// every one of its own scripts removed instead of disabling JavaScript.
for (const colorScheme of ["light", "dark"] as const) {
  test(`the bare address without its scripts has no accessibility violations (${colorScheme})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.route(/\/$/, async (route) => {
      if (new URL(route.request().url()).pathname !== ROOT) return route.continue();
      const response = await route.fetch();
      const html = (await response.text()).replace(/<script\b[\s\S]*?<\/script>/g, "");
      await route.fulfill({ response, body: html });
    });
    await page.goto(ROOT);
    await expect(page.locator(".chooser")).toBeVisible();
    await expect(page.locator(".loader")).toBeHidden();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await context.close();
  });
}
