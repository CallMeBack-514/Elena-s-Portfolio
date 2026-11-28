// Invariant (spec: articles-section): an Article has no detail page. Under
// /{lang}/articles/ there is only the Section page, the "all" page and one
// page per Outlet other than Le Devoir (the default at the bare address).
import { expect, test } from "@playwright/test";
import { builtPages } from "../support/pages";
import { outletSlug } from "../../src/lib/entries";
import { publishedArticles } from "../support/articles";

test("no Article detail pages: only the Articles page, 'all' and the Outlet filter pages", () => {
  const outlets = new Set(
    publishedArticles()
      .map((a) => a.outlet)
      .filter((outlet) => outlet !== "Le Devoir")
      .map(outletSlug),
  );
  const allOutlets = new Set(publishedArticles().map((a) => a.outlet));
  const allowed = allOutlets.size >= 2 ? new Set([...outlets, "all"]) : new Set<string>();
  for (const path of builtPages()) {
    const match = path.match(/^\/(fr|en|it)\/articles\/(.*)$/);
    if (!match) continue;
    const rest = match[2].replace(/\/$/, "");
    if (rest === "") continue;
    expect(allowed.has(rest), `${path} is not an Outlet filter page`).toBe(true);
  }
});
