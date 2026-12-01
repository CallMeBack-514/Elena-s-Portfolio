// The real Article data, read raw so E2E tests can assert against whatever
// Elena's current Articles are, rather than hard-coding titles that change.
import { readFileSync } from "node:fs";

export interface RawArticle {
  id: string;
  status: "published" | "draft";
  order: number;
  workTitle: string;
  originalLanguage: "fr" | "en" | "it";
  outlet: string;
  url: string;
  date: string;
  description: Record<"fr" | "en" | "it", { value: string }>;
  image?: string;
  kicker?: Record<"fr" | "en" | "it", { value: string }>;
}

export function articles(file = "src/data/entries/articles.json"): RawArticle[] {
  return JSON.parse(readFileSync(file, "utf8")) as RawArticle[];
}

/**
 * Published Articles, newest Date first, as every list shows them. Ties
 * break by id (astro:content's own collection order), matching the real
 * Section pages exactly.
 */
export function publishedArticles(file?: string): RawArticle[] {
  return articles(file)
    .filter((a) => a.status === "published")
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
}
