// Spec: tele-section (Clips — no embed exists for Radio-Canada, so a Clip
// Card leads straight to the video, same shape as an Article Card).
import { expect, test } from "@playwright/test";
import { publishedClips } from "../support/tele";

const titles = (page: import("@playwright/test").Page) => page.locator(".card .card-title-text");

test("the Télé page lists every Published Clip in Elena's Order", async ({ page }) => {
  await page.goto("/en/tele/");
  await expect(titles(page)).toHaveText(publishedClips().map((c) => c.workTitle));
});

test("no Outlet filter is shown while every Clip shares one Outlet", async ({ page }) => {
  const response = await page.goto("/fr/tele/radio-canada/");
  expect(response?.status()).toBe(404);
  await page.goto("/fr/tele/");
  await expect(page.getByRole("navigation", { name: "Filtrer par média" })).toHaveCount(0);
});

test("a Clip Card shows its own category as the kicker, and its duration after the date", async ({
  page,
}) => {
  const [first] = publishedClips();
  await page.goto("/fr/tele/");
  const card = page.locator(".card").first();
  await expect(card.locator(".kicker")).toHaveText(first.kicker!.fr.value);
  await expect(card.locator(".kicker")).not.toHaveText("Télé");
  await expect(card.locator(".card-meta")).toContainText(`${first.durationMinutes} min`);
});

test("activating a Clip Card opens the real Radio-Canada address in a new tab", async ({
  page,
  context,
}) => {
  const [first] = publishedClips();
  // Answer the Outlet's address locally: the test never leaves the machine.
  await context.route(first.url, (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Radio-Canada</title>" }),
  );
  await page.goto("/en/tele/");
  const link = page.locator(".card").first().locator(".card-title a");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
  const [tab] = await Promise.all([context.waitForEvent("page"), link.click()]);
  await expect(tab).toHaveURL(first.url);
  await expect(page).toHaveURL("/en/tele/");
  expect(await tab.evaluate(() => window.opener)).toBeNull();
});

test("the Main page's Télé block shows up to three Clips with a link to the full Section", async ({
  page,
}) => {
  await page.goto("/fr/");
  const block = page.locator("#tele");
  const list = publishedClips();
  await expect(block.locator(".card")).toHaveCount(Math.min(3, list.length));
  await expect(block.getByRole("link", { name: /Tout voir/ })).toHaveAttribute(
    "href",
    "/fr/tele/",
  );
});
