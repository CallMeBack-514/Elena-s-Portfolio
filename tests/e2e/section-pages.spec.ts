// Spec: section-pages.
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("every Section has a page in Italian, headed by its Italian name", async ({ page }) => {
  for (const [path, name] of [
    ["articles", "Articoli"],
    ["radio", "Radio"],
    ["tele", "TV"],
    ["balados", "Podcast"],
    ["web", "Web"],
    ["these", "Tesi"],
    ["art", "Arte"],
    ["about", "Chi sono"],
  ]) {
    const response = await page.goto(`/it/${path}/`);
    expect(response?.status()).toBe(200);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(name);
  }
});

// Every Section has real published content now (issue #29): neither of
// these "coming soon, no list" scenarios has an empty Section left to
// exercise it against.
test.skip("an empty Section says coming soon, with no list", async ({ page }) => {
  await page.goto("/fr/art/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Art");
  await expect(page.locator("main").getByText("En cours d'ajout.")).toBeVisible();
  await expect(page.locator("main ul.cards, main .card")).toHaveCount(0);
});

test.skip("Radio and Web say coming soon in English, with no list", async ({ page }) => {
  for (const [path, name] of [
    ["radio", "Radio"],
    ["web", "Web"],
  ]) {
    await page.goto(`/en/${path}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.locator("main").getByText("Coming soon.")).toBeVisible();
    await expect(page.locator("main ul.cards, main .card")).toHaveCount(0);
  }
});

test("the About page shows the whole Portrait and the Collaborations", async ({ page }) => {
  await page.goto("/fr/about/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText("À propos");
  const main = page.locator("main");
  await expect(
    main.getByRole("heading", { name: "Journaliste multiplateforme à Radio-Canada, à Toronto" }),
  ).toBeVisible();
  const bio = await readFile("src/data/text-blocks/portrait.json", "utf8").then(
    (raw) => JSON.parse(raw).bio as { fr: { value: string } }[],
  );
  await expect(main.locator(".stand")).toHaveText(bio.map((p) => p.fr.value));
  await expect(main.getByText("Par Elena Meyer · Toronto")).toBeVisible();
  await expect(main.getByRole("complementary").locator(".outlet").last()).toHaveText("CIBL");
  await expect(main.getByRole("link", { name: /Lire la suite/ })).toHaveCount(0);
  await expect(main.locator(".portrait-photo")).toHaveAttribute("alt", "Portrait d'Elena Meyer");
});

test("the Thèse page shows the programme, the question, the summary and the note", async ({
  page,
}) => {
  await page.goto("/en/these/");
  await expect(page.locator("main .programme")).not.toBeEmpty();
  await expect(page.locator("main blockquote")).toBeVisible();
  await expect(page.locator("main .lede")).not.toBeEmpty();
  const noteCount = await readFile("src/data/text-blocks/these.json", "utf8").then(
    (raw) => (JSON.parse(raw).note as unknown[]).length,
  );
  await expect(page.locator("main .thesis-note p")).toHaveCount(noteCount);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("the Articles page fits the screen with one Card per row", async ({ page }) => {
    await page.goto("/fr/articles/");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
    const lefts = await page
      .locator(".cards > li")
      .evaluateAll((els) => els.slice(0, 3).map((el) => el.getBoundingClientRect().left));
    expect(new Set(lefts).size).toBe(1);
  });

  for (const path of ["radio", "tele", "balados", "web", "these", "art", "about"]) {
    test(`/${path}/ fits the screen`, async ({ page }) => {
      await page.goto(`/en/${path}/`);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(360);
    });
  }
});
