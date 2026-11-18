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

test("an empty Section says coming soon, with no list", async ({ page }) => {
  await page.goto("/fr/tele/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Télé");
  await expect(page.locator("main").getByText("En cours d'ajout.")).toBeVisible();
  await expect(page.locator("main ul.cards, main .card")).toHaveCount(0);
});

test("Radio and Web say coming soon in English, with no list", async ({ page }) => {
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
  // No photo is recorded yet: no broken or empty image.
  await expect(main.locator("img")).toHaveCount(0);
});

test("the Thèse page shows the question, the summary and four labelled fields", async ({
  page,
}) => {
  await page.goto("/en/these/");
  await expect(page.locator("main blockquote")).toBeVisible();
  await expect(page.locator("main .lede")).not.toBeEmpty();
  await expect(page.locator("main dl.facts dt")).toHaveText([
    "Field",
    "Framework",
    "Deliverable",
    "Defence",
  ]);
  await expect(page.locator("main dl.facts dd")).toHaveCount(4);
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
