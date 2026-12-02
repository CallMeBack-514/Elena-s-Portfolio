// Spec: site-navigation.
import { expect, test, type Page } from "@playwright/test";

const PHONE = { width: 360, height: 740 };
const nav = (page: Page) => page.locator("nav.nav");
const menuButton = (page: Page) => nav(page).locator(".menu-toggle");
const FR_NAV = [
  "Accueil",
  "Articles",
  "Radio",
  "Télé",
  "Balados",
  "Web",
  "Thèse",
  "Art",
  "À propos",
];

test("the nav starts with Home, then links to every Section page in order", async ({ page }) => {
  await page.goto("/en/");
  const links = nav(page).getByRole("link");
  const names = await links.evaluateAll((els) =>
    els.map((el) => el.getAttribute("aria-label") ?? el.textContent?.trim()),
  );
  expect(names).toEqual([
    "Home",
    "Articles",
    "Radio",
    "TV",
    "Podcasts",
    "Web",
    "Thesis",
    "Art",
    "About",
  ]);
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(
    ["", "articles/", "radio/", "tele/", "balados/", "web/", "these/", "art/", "about/"].map(
      (p) => `/en/${p}`,
    ),
  );
});

// The current page (and hover) mark the link's own stretch of the navbar's
// bottom rule in accent, rather than a background pill (global.css, .nav
// a::after).
test("Home is the only current link on the Main page, and shows the current-page indicator", async ({
  page,
}) => {
  await page.goto("/fr/");
  const current = nav(page).locator("[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toHaveAccessibleName("Accueil");
  await expect(current.locator("svg")).toHaveAttribute("aria-hidden", "true");
  const afterWidth = await current.evaluate((el) => getComputedStyle(el, "::after").width);
  expect(afterWidth).not.toBe("0px");
});

test("on a Section page its link is the current page, with the indicator and no underline", async ({
  page,
}) => {
  await page.goto("/fr/articles/");
  const current = nav(page).locator("[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toHaveText("Articles");
  const style = await current.evaluate((el) => {
    const after = getComputedStyle(el, "::after");
    return { afterWidth: after.width, line: getComputedStyle(el).textDecorationLine };
  });
  expect(style.afterWidth).not.toBe("0px");
  expect(style.line).toBe("none");
});

test("on an Outlet filter page, only the Articles link is marked, as the location", async ({
  page,
}) => {
  // Le Devoir is the default Outlet and lives at the bare /articles/
  // address, with no slug of its own; Radio-Canada does have one.
  await page.goto("/fr/articles/radio-canada/");
  const current = nav(page).locator("[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText("Articles");
  await expect(current).toHaveAttribute("aria-current", "location");
});

test("Home leads to the Main page; the masthead name is neither a link nor a heading", async ({
  page,
}) => {
  await page.goto("/it/articles/");
  const mast = page.locator(".mast");
  await expect(mast.getByRole("link")).toHaveCount(0);
  await expect(mast.getByRole("heading")).toHaveCount(0);
  await expect(mast.getByText("Elena Meyer")).toBeVisible();

  await page.goto("/en/these/");
  await nav(page).getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL("/en/");
});

test("the nav has one thin rule under it and none above", async ({ page }) => {
  await page.goto("/fr/");
  const frame = await page.locator(".nav .wrap > div").evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      bottom: s.borderBottomStyle,
      bottomWidth: s.borderBottomWidth,
      top: s.borderTopStyle,
      shadow: s.boxShadow,
    };
  });
  expect(frame).toEqual({ bottom: "solid", bottomWidth: "1px", top: "none", shadow: "none" });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("the menu button opens a full-screen menu and reports it is expanded", async ({ page }) => {
    await page.goto("/fr/");
    const button = menuButton(page);
    await expect(nav(page).getByRole("link", { name: "Articles" })).toBeHidden();
    await expect(button).toHaveAccessibleName("Ouvrir le menu");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAccessibleName("Fermer le menu");
    for (const name of FR_NAV) {
      await expect(nav(page).getByRole("link", { name, exact: true })).toBeVisible();
    }
    const box = await nav(page).boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: PHONE.width, height: PHONE.height });
  });

  // The keyboard journey is an invariant: tests/invariants/navigation.spec.ts.

  test("following a link closes the menu", async ({ page }) => {
    await page.goto("/it/");
    await menuButton(page).click();
    await nav(page).getByRole("link", { name: "Tesi" }).click();
    await expect(page).toHaveURL("/it/these/");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
  });

  test("growing the window past 820 px closes the menu", async ({ page }) => {
    await page.goto("/en/");
    await menuButton(page).click();
    await page.setViewportSize({ width: 1024, height: 740 });
    await expect(page.locator("html")).toHaveAttribute("data-menu", "closed");
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
    await expect(menuButton(page)).toBeHidden();
  });
});

// The no-JavaScript nav on a phone is an invariant: tests/invariants/navigation.spec.ts.
