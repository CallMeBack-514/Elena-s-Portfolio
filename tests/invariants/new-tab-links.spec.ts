// Invariant (spec: articles-section, "New-tab link does not expose the
// opener"): every link that opens a new tab carries rel="noopener", so the
// page it opens gets no handle on ours. Reads the built HTML, so every page
// and every kind of link (Article Cards, Contact links, future embeds) is
// covered. A Playwright spec rather than Vitest because Playwright builds
// dist/ first.
import { expect, test } from "@playwright/test";
import { builtHtml, builtPages } from "../support/pages";

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")
    .exec(tag)
    ?.slice(1)
    .find((value) => value !== undefined);

test("every link that opens a new tab carries rel=noopener", () => {
  let newTabLinks = 0;
  const exposed: string[] = [];
  for (const path of builtPages()) {
    for (const [tag] of builtHtml(path).matchAll(/<a\s[^>]*>/gi)) {
      if (attribute(tag, "target")?.toLowerCase() !== "_blank") continue;
      newTabLinks++;
      const rel = (attribute(tag, "rel") ?? "").toLowerCase().split(/\s+/);
      if (!rel.includes("noopener")) exposed.push(`${path}: ${tag}`);
    }
  }
  // Article Cards and Contact links open new tabs: none at all would mean
  // the parsing above broke, not that the site is safe.
  expect(newTabLinks).toBeGreaterThan(0);
  expect(exposed).toEqual([]);
});
