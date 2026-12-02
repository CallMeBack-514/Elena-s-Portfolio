// Invariant: no page scrolls sideways, at any window width. A horizontal
// scrollbar on a page that was never meant to have one is always a layout
// fault — something inside is wider than the window and nothing clipped or
// reflowed it.
//
// Guards the regression this suite was extended for: Thèse's two-column
// split only collapses to one column at 720px, but the audio player's
// control row is a flex row of `flex: 0 0 auto` children that neither
// shrink nor wrap, so it was wider than its column on every window from
// 721px to ~1030px and spilled out of the document. The e2e suite checked
// 360px only, which is why it went unseen between the breakpoints.
//
// So this sweeps widths, not pages. Walking all 39 built pages instead
// costs three minutes of page loads, buys three translations of the same
// thirteen layouts, and saturates the machine badly enough to time out the
// specs running beside it — measured, not assumed. One page per layout
// with the Languages rotated through them keeps the coverage that matters.
import { expect, test, type Page } from "@playwright/test";

/** Every layout the site has, with the three Languages spread across them
 *  so no layout is only ever measured holding French text. Thèse appears
 *  twice: it is where the bug was, and its player is the widest fixed
 *  thing on the site. */
const PAGES = [
  "/fr/these/",
  "/en/these/",
  "/it/",
  "/fr/art/",
  "/en/balados/",
  "/it/articles/",
  "/fr/articles/all/",
  "/en/radio/",
  "/it/tele/",
  "/fr/tele/directs/",
  "/en/about/",
  "/it/web/",
];

/** The narrow end, then every 25px across the band where the two-column
 *  blocks live and where the player's row broke, up past the measure. */
const WIDTHS = [360, 414, 600, ...Array.from({ length: 37 }, (_, i) => 700 + i * 25), 1700, 1920];

/** Resizes rather than reloading, and measures straight away: page.evaluate
 *  flushes layout, so the figure is right for the CSS as it stands. The two
 *  scripts that watch the width (bg-pattern.ts, photo-grid.ts) rebuild
 *  behind a 150ms debounce, but neither changes how wide anything is —
 *  bg-pattern only sets `top` on boxes CSS has already sized, and
 *  photo-grid's columns are flex children with `min-width: 0`. A settle
 *  long enough for them cost five times the measuring and bought nothing. */
async function overflowsAt(page: Page, widths: number[]): Promise<string[]> {
  const over: string[] = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const [scrollWidth, clientWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    if (scrollWidth > clientWidth) over.push(`${width}px: ${scrollWidth} > ${clientWidth}`);
  }
  return over;
}

test("no page scrolls sideways, at any width", async ({ page }) => {
  test.setTimeout(300_000);
  for (const path of PAGES) {
    await page.goto(path);
    expect.soft(await overflowsAt(page, WIDTHS), path).toEqual([]);
  }
});
