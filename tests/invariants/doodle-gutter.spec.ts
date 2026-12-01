// Invariant (spec: main-page, the hand-drawn corner doodles): a doodle is
// decoration in the margin, so above the phone layout it never reaches into
// the page's content or its navigation. It is sized from the gutter either
// side of .wrap (global.css, --doodle-size), so it shrinks with the window,
// and collapses rather than leaving a sliver once the gutter is too narrow
// to hold one.
//
// Guards the regression this suite was extended for: the doodles used to be
// a fixed 298px pinned to left: 0 / right: 0, which only clears a 1320px
// measure on a window ~1916px wide or more. Every narrower laptop had them
// sitting under the text, worst of all under the nav's last link.
import { expect, test, type Page } from "@playwright/test";
import { builtPages, ROOT } from "../support/pages";

/** Above this width the gutter is the doodles' home; at or below it they are
 *  the drawn design of the phone layout and overlap the text on purpose. */
const PHONE_WIDTH = 700;

/** The width the bug was reported at (a MacBook) first, then the reference
 *  the composition was drawn for, then down to the edge of the phone
 *  layout: 821px is the first width that is not it. */
const WIDTHS = [1512, 1920, 1440, 1280, 1024, 821];

const DOODLES = ".bg-corner, .bg-band-bottom > div, .bg-pattern-tile";

const CONTENT = [
  "header a",
  "header button",
  "main a",
  "main h1",
  "main h2",
  "main h3",
  "main p",
  "main li",
  "main img",
  "main button",
  "footer a",
  "footer p",
].join(", ");

type Report = {
  rendered: number;
  overlaps: string[];
  inGutter: string[];
  cropped: string[];
};

/** Measures the laid-out boxes: the doodle size is a CSS expression over the
 *  window, the reader's font size and .wrap's measure, so only the browser
 *  knows the answer. */
async function report(page: Page, doodles: string, content: string): Promise<Report> {
  await page.waitForLoadState("load");
  // bg-pattern.ts rebuilds the tiles down the sides once late content has
  // settled (its own 800ms timer), so the full set exists only after that.
  await page.waitForTimeout(900);

  return page.evaluate(
    ([doodleSelector, contentSelector]) => {
      const box = (el: Element) => el.getBoundingClientRect();
      const shown = (el: Element) => {
        const r = box(el);
        return r.width > 0.01 && r.height > 0.01 && getComputedStyle(el).visibility !== "hidden";
      };
      const name = (el: Element) =>
        `${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(/\s+/)[0]}` : ""}`;

      const rendered = [...document.querySelectorAll(doodleSelector)].filter(shown);
      const wrap = box(document.querySelector(".wrap")!);
      const viewport = document.documentElement.clientWidth;

      const overlaps: string[] = [];
      for (const doodle of rendered) {
        const d = box(doodle);
        for (const el of document.querySelectorAll(contentSelector)) {
          if (!shown(el)) continue;
          const c = box(el);
          const over = Math.min(d.right, c.right) - Math.max(d.left, c.left);
          const down = Math.min(d.bottom, c.bottom) - Math.max(d.top, c.top);
          // Half a pixel of contact is a rounded edge, not an overlap.
          if (over > 0.5 && down > 0.5) {
            overlaps.push(
              `${name(doodle)} over ${name(el)} "${(el.textContent ?? "").trim().slice(0, 30)}"`,
            );
          }
        }
      }

      return {
        rendered: rendered.length,
        overlaps: [...new Set(overlaps)],
        // Inside the gutter means clear of .wrap's box on one side or the
        // other — the text and the nav live inside that box.
        inGutter: rendered
          .filter((el) => !(box(el).right <= wrap.left + 0.5 || box(el).left >= wrap.right - 0.5))
          .map(name),
        // Collapsed, never clipped: a doodle in the gutter is whole.
        cropped: rendered
          .filter((el) => box(el).left < -0.5 || box(el).right > viewport + 0.5)
          .map(name),
      };
    },
    [doodles, content] as const,
  );
}

function check(label: string, r: Report) {
  expect.soft(r.overlaps, `${label}: doodle over content`).toEqual([]);
  expect.soft(r.inGutter, `${label}: doodle reaching into .wrap`).toEqual([]);
  expect.soft(r.cropped, `${label}: doodle cropped by the window`).toEqual([]);
}

test("no doodle reaches into the content, at any width above the phone layout", async ({
  page,
}) => {
  test.setTimeout(180_000);
  // One page per shape the layout takes: the Main page (every preview block
  // and the longest run of tiles), a Section page, About's portrait grid and
  // Thèse's two-column split.
  const paths = ["/fr/", "/fr/articles/", "/en/about/", "/it/these/"];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      check(`${width}px ${path}`, await report(page, DOODLES, CONTENT));
    }
  }
});

test("no doodle reaches into the content on any built page", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1512, height: 900 });
  for (const path of builtPages()) {
    if (path === ROOT) continue; // the chooser carries no page chrome
    await page.goto(path);
    check(`1512px ${path}`, await report(page, DOODLES, CONTENT));
  }
});

// Without this the two tests above pass on a site that simply stopped
// drawing doodles. 1920px is the width the composition was drawn for: the
// gutter is 300px there and the full-size pair has to be in it.
test("the reference width still draws the doodles, in the gutter", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/fr/");
  const r = await report(page, DOODLES, CONTENT);
  expect(r.rendered).toBeGreaterThan(2);
  check("1920px /fr/", r);

  const width = await page
    .locator(".bg-corner-tl")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(290);
});

// The phone layout is deliberately outside the rule above: there is no
// gutter at that width, and the smaller pair crossing the corners of the
// text is how the page is drawn. Here so that removing them reads as a
// decision rather than a side effect of a change to the gutter maths.
test("a phone still draws its corner doodles", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/fr/");
  const r = await report(page, DOODLES, CONTENT);
  expect(r.rendered).toBeGreaterThan(2);
  expect(r.cropped).toEqual([]);
});
