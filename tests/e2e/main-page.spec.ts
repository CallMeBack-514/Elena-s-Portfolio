// Spec: main-page.
import { expect, test } from "@playwright/test";
import { publishedArticles } from "../support/articles";

test("masthead: Elena's name is the only level-1 heading, with tagline and location", async ({
  page,
}) => {
  await page.goto("/en/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText("Elena Meyer");
  await expect(page.locator(".mast .motto")).toHaveText("Multiplatform journalist");
  await expect(page.getByText("Toronto · Montréal")).toBeVisible();
});

test("the portrait is a Preview: first paragraph, no byline, no image, Read more to About", async ({
  page,
}) => {
  await page.goto("/fr/");
  const portrait = page.locator(".front .lead");
  await expect(
    portrait.getByRole("heading", {
      name: "Journaliste multiplateforme à Radio-Canada, à Toronto",
    }),
  ).toBeVisible();
  await expect(portrait.locator(".stand")).toHaveCount(1);
  await expect(portrait.getByText(/passionnée par la vie des idées/i)).toBeVisible();
  await expect(page.getByText("Par Elena Meyer · Toronto")).toHaveCount(0);
  const more = portrait.getByRole("link", { name: /^Lire la suite/ });
  await expect(more).toHaveAttribute("href", "/fr/about/");
  // The arrow is an inline <svg class="arrow">, not a literal "→" character.
  await expect(more.locator("svg.arrow")).toHaveCount(1);
  // The Preview's one image is the duotone hero photo (asserted clickable by
  // the next test); About's framed .portrait-photo belongs to `full` mode only.
  await expect(portrait.locator("img.lead-media")).toHaveCount(1);
  await expect(page.locator(".front .portrait-photo")).toHaveCount(0);
});

test("the hero photo is clickable anywhere, not just the Read more text, with one tab stop", async ({
  page,
}) => {
  await page.goto("/en/");
  const lead = page.locator(".front .lead--duotone");
  // One real link for the whole card (same "one tab stop" convention as a Card):
  // the Read more text is the only focusable control.
  await expect(lead.getByRole("link")).toHaveCount(1);

  const box = await lead.boundingBox();
  if (!box) throw new Error("hero lead not visible");
  // Click near the top-left corner: over the photo, far from the Read more
  // link that sits at the bottom-right of the overlay text.
  await page.mouse.click(box.x + 20, box.y + 20);
  await expect(page).toHaveURL(/\/en\/about\/$/);
});

// Collaborations moved to the About page (PortraitBlock's `full` mode only):
// covered by tests/e2e/section-pages.spec.ts "the About page shows the whole
// Portrait and the Collaborations".

test("each Section has a block, in nav order, between the portrait and Contact", async ({
  page,
}) => {
  await page.goto("/fr/");
  const ids = await page.locator("main > section").evaluateAll((els) => els.map((el) => el.id));
  expect(ids).toEqual(["articles", "radio", "tele", "balados", "web", "these", "art", "contact"]);
});

// Radio and Web both have real published content now (issue #29): this
// scenario has no empty Section left to exercise it against.
test.skip("the Radio and Web blocks say coming soon and link to their pages", async ({ page }) => {
  await page.goto("/fr/");
  for (const [id, name] of [
    ["radio", "Radio"],
    ["web", "Web"],
  ]) {
    const block = page.locator(`#${id}`);
    await expect(block.getByRole("heading", { level: 2 })).toHaveText(name);
    await expect(block.getByText("En cours d'ajout.")).toBeVisible();
    await expect(block.getByRole("link", { name: /Tout voir/ })).toHaveAttribute(
      "href",
      `/fr/${id}/`,
    );
  }
});

test("the Articles block previews the first three Published Articles and links to all", async ({
  page,
}) => {
  await page.goto("/fr/#articles");
  const block = page.locator("#articles");
  const firstThree = publishedArticles().slice(0, 3);
  await expect(block.locator(".card-title-text")).toHaveText(firstThree.map((a) => a.workTitle));
  const more = block.getByRole("link", { name: /^Tout voir/ });
  await expect(more).toHaveAttribute("href", "/fr/articles/");
  await expect(more).toContainText("Tout voir");
  await expect(more.locator("svg.arrow")).toHaveCount(1);
});

test("the Thèse block shows the question and links to its page, without the fields", async ({
  page,
}) => {
  await page.goto("/it/#these");
  const these = page.locator("#these");
  await expect(these.locator("blockquote")).toBeVisible();
  await expect(these.getByRole("link", { name: /Continua a leggere/ })).toHaveAttribute(
    "href",
    "/it/these/",
  );
  await expect(these.locator("dt, dd")).toHaveCount(0);
});

// Every Section has real published content now (issue #29): this scenario
// has no empty Section left to exercise it against.
test.skip("a Section without content says 'coming soon' in the page's Language", async ({
  page,
}) => {
  await page.goto("/it/");
  const art = page.locator("#art");
  await expect(art.getByRole("heading", { level: 2 })).toHaveText("Arte");
  await expect(art.getByText("In arrivo.")).toBeVisible();
  await expect(art.getByRole("list")).toHaveCount(0);
  await expect(art.getByRole("link", { name: /Vedi tutto/ })).toHaveAttribute("href", "/it/art/");
});

test("contact shows the email as text and the profile links, and no form", async ({ page }) => {
  for (const lang of ["fr", "en", "it"]) {
    await page.goto(`/${lang}/`);
    const contact = page.locator("#contact");
    await expect(contact.locator(".email")).toHaveText(/@/);
    // A social line reads "Instagram : @handle", with only the handle as the
    // link text (ContactLinks.astro) — so find it by its row, not its name.
    const profile = contact.locator("li", { hasText: "Instagram" }).getByRole("link");
    await expect(profile).toHaveAttribute("href", "https://www.instagram.com/elenameyr/");
    await expect(page.locator("form")).toHaveCount(0);
  }
});

test("the footer shows the build year", async ({ page }) => {
  await page.goto("/fr/");
  await expect(page.getByRole("contentinfo")).toHaveText(
    `© ${new Date().getFullYear()} Elena Meyer`,
  );
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("nothing scrolls sideways and the tools stay reachable", async ({ page }) => {
    await page.goto("/en/");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
    await expect(page.getByRole("navigation", { name: "Sections" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Language" })).toBeVisible();
  });
});
