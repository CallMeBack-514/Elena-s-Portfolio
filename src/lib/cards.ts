// What a Card shows (spec: entry-cards), built from an Entry for one page
// Language. EntryCard.astro renders this shape and never sees an Entry, so
// 2b-2 adds a builder per Entry type (Clip, Show…) without touching it.
import type { ImageMetadata } from "astro";
import type { Language, Section } from "./languages";
import type { Article, Clip, Collaboration, SubstackPost } from "./content";
import { inLang } from "./content";
import { formatDate } from "./format";
import { sectionName, t } from "../i18n/ui";

export interface CardView {
  href: string;
  /** Set when the Card leaves the site: the Outlet it leads to. */
  externalOutlet?: string;
  /** Opens in a new tab, without giving that page access to ours (Article Cards). */
  newTab: boolean;
  kicker: string;
  title: string;
  titleLang: Language;
  description: string;
  outlet: string;
  date: { iso: string; text: string };
  /** The Original language's code, shown only when it differs from the page's. */
  badge?: string;
  image?: ImageMetadata;
  /** Shown in the 3:2 placeholder when there is no image. */
  placeholder: string;
  /** Shown after the date in the meta line, for an Entry kind that records one. */
  duration?: { minutes: number; text: string };
  /** Shows a play-button overlay on the cover, signalling video content. */
  video?: boolean;
  /** Shows the cover image in full, uncropped (zine covers: cropping loses the design). */
  contain?: boolean;
}

const ARTICLES_SECTION: Section = "articles";
const TELE_SECTION: Section = "tele";

export function articleCard(article: Article, lang: Language): CardView {
  return {
    href: article.url,
    externalOutlet: article.outlet,
    newTab: true,
    kicker: article.kicker ? inLang(article.kicker, lang) : sectionName(lang, ARTICLES_SECTION),
    title: article.workTitle,
    titleLang: article.originalLanguage,
    description: inLang(article.description, lang),
    outlet: article.outlet,
    date: { iso: article.date, text: formatDate(article.date, lang) },
    badge: article.originalLanguage === lang ? undefined : article.originalLanguage.toUpperCase(),
    image: article.image,
    placeholder: sectionName(lang, ARTICLES_SECTION),
  };
}

export function clipCard(clip: Clip, lang: Language): CardView {
  return {
    href: clip.url,
    externalOutlet: clip.outlet,
    newTab: true,
    kicker: clip.kicker ? inLang(clip.kicker, lang) : sectionName(lang, TELE_SECTION),
    title: clip.workTitle,
    titleLang: clip.originalLanguage,
    description: inLang(clip.description, lang),
    outlet: clip.outlet,
    date: { iso: clip.date, text: formatDate(clip.date, lang) },
    badge: clip.originalLanguage === lang ? undefined : clip.originalLanguage.toUpperCase(),
    image: clip.image,
    placeholder: sectionName(lang, TELE_SECTION),
    duration: { minutes: clip.durationMinutes, text: `${clip.durationMinutes} min` },
    video: true,
  };
}

/** A Substack Post Card (Art › Substack): links out to Substack, like an Article. */
export function substackPostCard(post: SubstackPost, lang: Language): CardView {
  return {
    href: post.url,
    externalOutlet: "Substack",
    newTab: true,
    kicker: "Substack",
    title: post.workTitle,
    titleLang: "fr",
    description: inLang(post.description, lang),
    outlet: "Substack",
    date: { iso: post.date, text: formatDate(post.date, lang) },
    image: post.image,
    placeholder: "Substack",
  };
}

/** A Collaboration Card (Art › Collaborations): an outside project Elena contributed to. */
export function collaborationCard(collaboration: Collaboration, lang: Language): CardView {
  return {
    href: collaboration.url,
    newTab: true,
    kicker: t(lang, "art.collaborations"),
    title: collaboration.workTitle,
    titleLang: "fr",
    description: collaboration.description ? inLang(collaboration.description, lang) : "",
    outlet: t(lang, "art.zine"),
    date: { iso: collaboration.date, text: formatDate(collaboration.date, lang) },
    image: collaboration.image,
    placeholder: t(lang, "art.collaborations"),
    contain: true,
  };
}

/** The visually hidden text after an external Card's title: "(Le Devoir website, opens in a new tab)". */
export function externalSiteText(lang: Language, outlet: string): string {
  return t(lang, "card.externalSite").replace("{outlet}", outlet);
}
