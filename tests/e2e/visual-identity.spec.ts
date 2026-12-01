// Spec: visual-identity (accent, typefaces, rounded images, block-label
// marker) and external-resources (fonts are self-hosted). Checked through
// computed styles, so a token renamed or a rule dropped fails here.
import { expect, test, type Locator, type Page } from "@playwright/test";

const ACCENT = "rgba(210, 115, 93, 0.86)";

const css = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [prop, pseudoElement]) => getComputedStyle(el, pseudoElement).getPropertyValue(prop),
    [property, pseudo ?? null] as const,
  );

// Astro names each self-hosted family "<Family>-<hash>"; compare the family.
const familyName = (family: string) =>
  family
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/-[0-9a-f]{16}$/, "");

const firstFamily = async (locator: Locator) =>
  familyName((await css(locator, "font-family")).split(",")[0]!);

test("Home, block labels and kickers use the accent", async ({ page }) => {
  await page.goto("/fr/");
  const nav = page.getByRole("navigation", { name: "Sections" });
  // Other nav links are ink text with an accent underline on hover/current
  // (global.css, .nav a::after); Home alone is accent text.
  expect(await css(nav.getByRole("link", { name: "Accueil" }), "color")).toBe(ACCENT);
  expect(await css(page.locator(".kicker").first(), "color")).toBe(ACCENT);

  // On the Main page's duotone preview, the label sits over the photo and
  // reads against it (--bg), not the page background; About's full portrait
  // has no duotone override, so the label shows its true accent colour.
  await page.goto("/fr/about/");
  expect(await css(page.locator(".front .lead .label"), "color")).toBe(ACCENT);
});

test("titles use Work Sans, body and masthead Newsreader, the interface Libre Franklin", async ({
  page,
}) => {
  await page.goto("/en/");
  expect(await firstFamily(page.locator(".card-title").first())).toBe("Work Sans");
  expect(await firstFamily(page.locator("#articles .seghead h2"))).toBe("Work Sans");
  expect(await firstFamily(page.locator(".mast h1"))).toBe("Newsreader");
  expect(await firstFamily(page.locator(".card-desc").first())).toBe("Newsreader");
  const nav = page.getByRole("navigation", { name: "Sections" });
  expect(await firstFamily(nav.getByRole("link", { name: "Articles" }))).toBe("Libre Franklin");

  await page.goto("/fr/articles/");
  expect(await firstFamily(page.locator(".seghead h1"))).toBe("Work Sans");
  expect(await firstFamily(page.locator(".mast-name"))).toBe("Newsreader");
});

test("the chooser heading at the bare address uses Work Sans", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  expect(await firstFamily(page.locator(".chooser h1"))).toBe("Work Sans");
  await context.close();
});

/** The font faces the page actually loaded, with the origin of every font file. */
async function loadedFonts(page: Page, path: string) {
  const fontFiles: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "font") fontFiles.push(response.url());
  });
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const families = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family),
  );
  return { families: families.map(familyName), fontFiles };
}

test("the three typefaces load from the site's own origin, and Libre Caslon never does", async ({
  page,
  baseURL,
}) => {
  const { families, fontFiles } = await loadedFonts(page, "/en/");
  expect(new Set(families)).toEqual(new Set(["Newsreader", "Libre Franklin", "Work Sans"]));
  const own = new URL(baseURL!).origin;
  expect(fontFiles.length).toBeGreaterThan(0);
  for (const url of fontFiles) expect(new URL(url).origin).toBe(own);
  expect(fontFiles.filter((url) => /caslon/i.test(url))).toEqual([]);

  const declared = await page.evaluate(() => [...document.fonts].map((f) => f.family));
  expect(declared.filter((f) => /caslon/i.test(f))).toEqual([]);
});

test("Card images and the placeholder have rounded corners and clip the hover scale", async ({
  page,
}) => {
  await page.goto("/fr/articles/");
  const media = page.locator(".card-media").first();
  expect(parseFloat(await css(media, "border-top-left-radius"))).toBeGreaterThan(0);
  expect(await css(media, "overflow")).toBe("hidden");

  const photo = page.locator(".portrait-photo");
  await page.goto("/fr/about/");
  if ((await photo.count()) > 0) {
    expect(parseFloat(await css(photo.first(), "border-top-left-radius"))).toBeGreaterThan(0);
  }
});

test("block headings and labels carry the accent square; kickers and nav links do not", async ({
  page,
}) => {
  await page.goto("/it/");
  const square = (locator: Locator) => css(locator, "background-color", "::before");
  expect(await square(page.locator("#articles .seghead h2"))).toBe(ACCENT);
  // The square is decorative: the heading's accessible name is its text alone.
  await expect(page.getByRole("heading", { name: "Articoli", exact: true })).toBeVisible();

  // Collaborations and the full Portrait label live on About, not the Main page.
  await page.goto("/it/about/");
  expect(await square(page.locator(".front aside h2"))).toBe(ACCENT);
  expect(await square(page.locator(".front .lead .label"))).toBe(ACCENT);
  await page.goto("/it/");

  expect(await css(page.locator(".kicker").first(), "content", "::before")).toBe("none");
  const navLink = page.getByRole("navigation", { name: "Sezioni" }).getByRole("link").nth(1);
  expect(await css(navLink, "content", "::before")).toBe("none");
});
