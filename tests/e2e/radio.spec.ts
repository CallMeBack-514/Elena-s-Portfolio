// Spec: radio-section (the Radio Section page and its Station blocks).
//
// An embedded Appearance's open/close behaviour is not re-tested here: a
// Station's embedded Appearance renders the identical
// `.episode[data-spotify-episode-id]` / `.episode-embed` markup a Show's
// Episode does, consumed by the same shared `initSpotifyEmbeds` script
// (src/scripts/spotify-embed.ts) — already covered by tests/e2e/balados.spec.ts.
// CIBL now has real embedded Appearances too, but exercising the open/close
// reveal again here would only re-prove that shared mechanism, not anything
// specific to Radio.
import { expect, test } from "@playwright/test";
import { publishedStations } from "../support/radio";

test("the Radio page lists every Published Station in Elena's Order", async ({ page }) => {
  await page.goto("/en/radio/");
  const titles = page.locator(".show-block .show-title");
  await expect(titles).toHaveText(publishedStations().map((s) => s.title));
});

test("Radio-Canada's link-only Appearance shows the émission, the subject, and a Listen-here button that opens a new tab", async ({
  page,
}) => {
  await page.goto("/fr/radio/");
  const radioCanada = publishedStations().find((s) => s.id === "radio-canada")!;
  const appearance = radioCanada.appearances[0]!;
  const block = page.locator(".show-block").first();
  const details = block.locator(".episode").first();

  await expect(details.locator(".episode-title")).toHaveText(appearance.title);
  await expect(details.locator(".episode-meta")).toContainText(appearance.show);
  await details.locator("summary").click();
  await expect(details.locator(".episode-desc")).toHaveText(appearance.description.fr.value);

  const button = details.locator("a.listen-button");
  await expect(button).toHaveAttribute("href", appearance.url!);
  await expect(button).toHaveAttribute("target", "_blank");
  await expect(button).toHaveAttribute("rel", "noopener");
  await expect(page.locator("iframe")).toHaveCount(0);
});

// CIBL and CKUT both got real Appearances since this was written (issue
// #29): no published Station currently has zero, so this scenario has
// nothing left to exercise it against.
test.skip("a Station with no Appearances yet says so, not the Section-level 'coming soon'", async ({
  page,
}) => {
  await page.goto("/en/radio/");
  const cibl = publishedStations().find((s) => s.id === "cibl")!;
  expect(cibl.appearances).toHaveLength(0);
  const ciblBlock = page.locator(".show-block", { hasText: cibl.title });

  await expect(ciblBlock.locator(".soon")).toHaveText("Nothing yet.");
  // The Section-level "coming soon" note (a different string) never appears:
  // Radio as a whole has a real Appearance, even though this one Station does not.
  await expect(page.getByText("Coming soon.", { exact: true })).toHaveCount(0);
});

test("the Main page's Radio block shows every Station too", async ({ page }) => {
  await page.goto("/fr/#radio");
  const section = page.locator("#radio");
  // Compact mode (StationBlock.astro): a round logo + name, not the full
  // .show-block/.show-title the Section page uses.
  const titles = section.locator(".station-preview-name");
  await expect(titles).toHaveText(publishedStations().map((s) => s.title));
});
