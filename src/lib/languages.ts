// The site's three Languages (GLOSSARY: Language). French is the default:
// it is Elena's working language and the fallback for the bare address.
export const LANGUAGES = ["fr", "en", "it"] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "fr";

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

/**
 * The Language to send a Visitor to from the bare address: the first of
 * their browser's preferred languages we support, matched on the primary
 * subtag ("en-CA" → "en"), otherwise French.
 */
export function pickLanguage(preferences: readonly string[]): Language {
  for (const tag of preferences) {
    const primary = tag.split("-")[0]?.toLowerCase() ?? "";
    if (isLanguage(primary)) return primary;
  }
  return DEFAULT_LANGUAGE;
}

// The content Sections, in nav order. `id` is the anchor and the URL path,
// identical in every Language; the visible names live in src/i18n/ui.ts.
// They drive the Main page blocks and the "coming soon" pages.
export const SECTIONS = ["articles", "radio", "tele", "balados", "web", "these", "art"] as const;
export type Section = (typeof SECTIONS)[number];

// Every page the nav links to after the home icon. About is a Section in
// the glossary, but it holds the Portrait rather than Entries and has no
// Main page block (its Preview is the Portrait block), so it is kept out of
// SECTIONS instead of being skipped by every loop over them.
export const PAGES = [...SECTIONS, "about"] as const;
export type PageId = (typeof PAGES)[number];
