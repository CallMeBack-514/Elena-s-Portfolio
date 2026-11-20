// Spec: balados-section (the Balados Section page and its Show blocks).
import { expect, test } from "@playwright/test";
import { publishedShows } from "../support/balados";

test("the Balados page lists every Published Show in Elena's Order", async ({ page }) => {
  await page.goto("/en/balados/");
  const titles = page.locator(".show-block .show-title");
  await expect(titles).toHaveText(publishedShows().map((s) => s.title));
});

test("a Show lists every one of its Episodes, newest first, collapsed", async ({ page }) => {
  await page.goto("/fr/balados/");
  const show = publishedShows()[0]!;
  const block = page.locator(".show-block").first();
  const episodeTitles = block.locator(".episode-title");
  await expect(episodeTitles).toHaveText(show.episodes.map((e) => e.title));
  await expect(block.locator("iframe")).toHaveCount(0);
});

test("opening an Episode reveals its own Spotify player; closing it hides that player again", async ({
  page,
}) => {
  await page.goto("/fr/balados/");
  const show = publishedShows()[0]!;
  const episode = show.episodes[0]!;
  const details = page.locator(`.episode[data-spotify-episode-id="${episode.spotifyEpisodeId}"]`);
  const summary = details.locator("summary");
  const iframe = details.locator("iframe");

  await expect(page.locator("iframe")).toHaveCount(0);

  await summary.click();
  await expect(iframe).toHaveCount(1);
  await expect(iframe).toHaveAttribute(
    "src",
    `https://open.spotify.com/embed/episode/${episode.spotifyEpisodeId}`,
  );
  await expect(iframe).toHaveAttribute("title", episode.title);

  await summary.click();
  await expect(iframe).toBeHidden();
});

test("an Episode is reachable and activatable by keyboard alone", async ({ page }) => {
  await page.goto("/en/balados/");
  const show = publishedShows()[0]!;
  const episode = show.episodes[0]!;
  const details = page.locator(`.episode[data-spotify-episode-id="${episode.spotifyEpisodeId}"]`);
  const summary = details.locator("summary");

  await summary.focus();
  await expect(summary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(details.locator("iframe")).toHaveCount(1);
});
