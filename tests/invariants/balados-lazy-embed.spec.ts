// Invariant (spec: balados-section): an Episode's Spotify player is never
// requested before a Visitor opens that Episode.
import { expect, test } from "@playwright/test";
import { builtPages } from "../support/pages";

const SPOTIFY_ORIGIN = "https://open.spotify.com";

test("Spotify is requested only after an Episode is opened", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const toSpotify = (url: string) => new URL(url).origin === SPOTIFY_ORIGIN;

  const baladosPages = builtPages().filter((path) => {
    const seg = path.split("/").filter(Boolean);
    return seg.includes("balados") || seg.length === 2; // Section pages + Main pages ("/fr/" etc.)
  });

  for (const path of baladosPages) {
    const beforeOpen: string[] = [];
    const onRequest = (request: { url(): string }) => {
      if (toSpotify(request.url())) beforeOpen.push(request.url());
    };
    page.on("request", onRequest);
    await page.goto(path, { waitUntil: "networkidle" });
    page.off("request", onRequest);
    expect(beforeOpen, `${path}: no Spotify request before opening an Episode`).toEqual([]);

    const firstEpisode = page.locator(".episode summary").first();
    if ((await firstEpisode.count()) === 0) continue; // page has no Balados block

    const spotifyRequest = page.waitForRequest((request) => toSpotify(request.url()));
    await firstEpisode.click();
    await expect(page.locator(".episode iframe").first()).toHaveAttribute(
      "src",
      new RegExp(`^${SPOTIFY_ORIGIN}/embed/episode/`),
    );
    // Resolves once a Spotify request actually fires; times out (failing the
    // test) if opening the Episode never triggers one.
    await spotifyRequest;
  }

  await context.close();
});
