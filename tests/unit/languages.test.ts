import { describe, expect, it } from "vitest";
import { PAGES, SECTIONS, pickLanguage } from "../../src/lib/languages";

describe("pickLanguage", () => {
  it("matches on the primary subtag", () => {
    expect(pickLanguage(["en-CA"])).toBe("en");
    expect(pickLanguage(["it-IT"])).toBe("it");
    expect(pickLanguage(["fr-CA"])).toBe("fr");
  });

  it("takes the first supported language in preference order", () => {
    expect(pickLanguage(["de-DE", "it", "en"])).toBe("it");
    expect(pickLanguage(["en-CA", "fr"])).toBe("en");
  });

  it("is case-insensitive", () => {
    expect(pickLanguage(["EN-gb"])).toBe("en");
  });

  it("falls back to French when nothing matches", () => {
    expect(pickLanguage(["de-DE", "es"])).toBe("fr");
  });

  it("falls back to French for an empty list", () => {
    expect(pickLanguage([])).toBe("fr");
  });
});

describe("SECTIONS and PAGES", () => {
  it("lists the content Sections in nav order", () => {
    expect(SECTIONS).toEqual(["articles", "radio", "tele", "balados", "web", "these", "art"]);
  });

  it("adds About after the content Sections, for the nav and the Section pages", () => {
    expect(PAGES).toEqual([...SECTIONS, "about"]);
  });
});
