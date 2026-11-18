import { describe, expect, it } from "vitest";
import { findBlockers, findEntryBlockers, readTextBlocks } from "../../src/lib/launch-readiness";

const reviewed = (value: string) => ({ value, reviewed: true });

describe("findBlockers", () => {
  it("returns nothing for reviewed text with no placeholders", () => {
    const blocks = [
      {
        block: "these",
        question: { fr: { value: "Q?" }, en: reviewed("Q?"), it: reviewed("Q?") },
      },
      { block: "contact", email: { value: "elena@example.org", placeholder: false } },
    ];
    expect(findBlockers(blocks)).toEqual([]);
  });

  it("lists each unreviewed English or Italian value with its path", () => {
    const blocks = [
      {
        block: "portrait",
        bio: [{ fr: { value: "Bio" }, en: { value: "Bio", reviewed: false }, it: reviewed("Bio") }],
        byline: { fr: { value: "Par" }, en: reviewed("By"), it: { value: "Di", reviewed: false } },
      },
    ];
    expect(findBlockers(blocks)).toEqual([
      { block: "portrait", path: "bio.0.en", reason: "unreviewed" },
      { block: "portrait", path: "byline.it", reason: "unreviewed" },
    ]);
  });

  it("treats an English or Italian value with no reviewed flag as unreviewed", () => {
    // check:launch reads the raw files without the schema, so it must not
    // depend on the schema having rejected a missing flag.
    const blocks = [
      { block: "site", tagline: { fr: { value: "L" }, en: { value: "L" }, it: reviewed("L") } },
    ];
    expect(findBlockers(blocks)).toEqual([
      { block: "site", path: "tagline.en", reason: "unreviewed" },
    ]);
  });

  it("lists placeholder values", () => {
    const blocks = [{ block: "contact", email: { value: "x@example.com", placeholder: true } }];
    expect(findBlockers(blocks)).toEqual([
      { block: "contact", path: "email", reason: "placeholder" },
    ]);
  });

  it("reports the CIBL collaboration as a placeholder until Elena confirms it", () => {
    const collaborations = readTextBlocks("src/data/text-blocks").filter(
      (b) => b.block === "collaborations",
    );
    expect(findBlockers(collaborations)).toContainEqual({
      block: "collaborations",
      path: "items.5",
      reason: "placeholder",
    });
  });

  it("never flags French, which is Elena's original", () => {
    const blocks = [
      {
        block: "site",
        tagline: { fr: { value: "Ligne" }, en: reviewed("Line"), it: reviewed("Linea") },
      },
    ];
    expect(findBlockers(blocks)).toEqual([]);
  });
});

describe("findEntryBlockers", () => {
  const description = (fr: boolean, en: boolean, it: boolean) => ({
    fr: { value: "Un reportage.", reviewed: fr },
    en: { value: "A report.", reviewed: en },
    it: { value: "Un reportage.", reviewed: it },
  });

  it("flags French too, because we draft Entry Descriptions in every Language", () => {
    const entries = [{ id: "fleuve", description: description(false, true, false) }];
    expect(findEntryBlockers("articles", entries)).toEqual([
      { block: "articles/fleuve", path: "description.fr", reason: "unreviewed" },
      { block: "articles/fleuve", path: "description.it", reason: "unreviewed" },
    ]);
  });

  it("treats a French Description with no reviewed flag as unreviewed", () => {
    const entries = [
      { id: "a", description: { ...description(true, true, true), fr: { value: "x" } } },
    ];
    expect(findEntryBlockers("articles", entries)).toEqual([
      { block: "articles/a", path: "description.fr", reason: "unreviewed" },
    ]);
  });

  it("returns nothing when every Description is reviewed", () => {
    const entries = [{ id: "a", description: description(true, true, true) }];
    expect(findEntryBlockers("articles", entries)).toEqual([]);
  });
});
