// Invariant (spec: balados-section, radio-section): a Spotify player is
// never requested before a Visitor opens the Episode or Appearance it
// belongs to. Both Sections share the same mechanism (ShowBlock and
// StationBlock both render `.episode[data-spotify-episode-id]` + an
// `.episode-embed`, consumed by the one shared script in
// src/scripts/spotify-embed.ts), so this invariant is not Section-specific:
// it runs against every built page, not a Balados- or Radio-only list.
import { expect, test } from "@playwright/test";
import { builtPages } from "../support/pages";

const SPOTIFY_ORIGIN = "https://open.spotify.com";

test("Spotify is requested only after an embedded Episode or Appearance is opened", async ({
  browser,
}) => {
  // Walks every built page to networkidle; the default 30s stopped being
  // enough once the Sections filled up with real images and media.
  test.setTimeout(180_000);
  const context = await browser.newContext();
  const page = await context.newPage();
  const toSpotify = (url: string) => new URL(url).origin === SPOTIFY_ORIGIN;

  for (const path of builtPages()) {
    const beforeOpen: string[] = [];
    const onRequest = (request: { url(): string }) => {
      if (toSpotify(request.url())) beforeOpen.push(request.url());
    };
    page.on("request", onRequest);
    await page.goto(path, { waitUntil: "networkidle" });
    page.off("request", onRequest);
    expect(beforeOpen, `${path}: no Spotify request before opening an embed`).toEqual([]);

    const firstEmbedded = page.locator("[data-spotify-episode-id] summary").first();
    if ((await firstEmbedded.count()) === 0) continue; // page has no embedded Episode/Appearance

    const spotifyRequest = page.waitForRequest((request) => toSpotify(request.url()));
    await firstEmbedded.click();
    const iframeSrc = await page
      .locator("[data-spotify-episode-id] iframe")
      .first()
      .getAttribute("src");
    expect(iframeSrc?.startsWith(`${SPOTIFY_ORIGIN}/embed/episode/`)).toBe(true);
    // Resolves once a Spotify request actually fires; times out (failing the
    // test) if opening it never triggers one.
    await spotifyRequest;
  }

  await context.close();
});
