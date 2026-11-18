// Invariant (spec: site-languages): every Visitor-facing page exists under
// /fr/, /en/ and /it/ with the same path after the prefix, and says so in
// <html lang>. The bare-address chooser is the one page outside Languages.
import { expect, test } from "@playwright/test";
import { LANGUAGES } from "../../src/lib/languages";
import { builtHtml, builtPages, ROOT } from "../support/pages";

test("every page exists in all three Languages, with a matching <html lang>", () => {
  const pages = builtPages().filter((path) => path !== ROOT);
  const rest = (path: string) => path.split("/").slice(2).join("/");

  for (const path of pages) {
    const lang = path.split("/")[1];
    expect(LANGUAGES, `${path} is outside a Language prefix`).toContain(lang);
    expect(builtHtml(path), `${path} <html lang>`).toMatch(new RegExp(`<html lang="${lang}"`));
    for (const other of LANGUAGES) {
      expect(pages, `${path} has no ${other} version`).toContain(`/${other}/${rest(path)}`);
    }
  }
  expect(pages).toEqual(expect.arrayContaining(["/fr/", "/en/", "/it/"]));
});

// Invariant (spec: site-languages): with JavaScript, the bare address never
// paints the language list before the redirect. On every frame the bare
// address records whether the list is visible, in sessionStorage so the
// record survives the redirect; the redirect's target is answered locally.
test("with JavaScript, the bare address never shows the language list", async ({ page }) => {
  await page.addInitScript(() => {
    if (location.pathname !== "/") return;
    const record = (visible: boolean) =>
      sessionStorage.setItem(
        "chooserSeen",
        (sessionStorage.getItem("chooserSeen") ?? "") + (visible ? "1" : "0"),
      );
    // Nothing paints while a stylesheet is still loading, so only frames
    // with every stylesheet applied count.
    const stylesReady = () =>
      [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every(
        (link) => link.sheet !== null,
      );
    const check = () => {
      const chooser = document.querySelector(".chooser");
      if (chooser && stylesReady()) record(chooser.checkVisibility());
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
    // Parsing has finished and the redirect module has not run yet: the
    // moment a flash would paint. Checked every time, whatever the timing.
    document.addEventListener("readystatechange", () => {
      if (document.readyState === "interactive") check();
    });
  });
  // Answered after a realistic delay, so frames are painted meanwhile.
  await page.route(/\/(fr|en|it)\/$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ contentType: "text/html", body: "<title>Main page</title>" });
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/(fr|en|it)\/$/);
  const seen = await page.evaluate(() => sessionStorage.getItem("chooserSeen") ?? "");
  expect(seen.length, "the list was never checked").toBeGreaterThan(0);
  expect(seen).not.toContain("1");
});
