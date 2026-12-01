// Shape of Elena's Entries (GLOSSARY: Entry) and the rules every Section
// shares: Published versus Draft, Elena's Order, the Outlet filter's slugs.
// Kept outside src/content.config.ts so unit tests can import it without
// astro:content. Build step 3 maps each field to a Supabase column.
//
// Unlike Text blocks, an Entry's French Description is drafted by us too,
// so all three Languages carry a `reviewed` flag (spec: prelaunch-visibility).
import { z } from "astro/zod";
import { LANGUAGES } from "./languages";

const text = z.string().trim().min(1);
const reviewedText = z.object({ value: text, reviewed: z.boolean() });

export const entryLocalized = z.object({ fr: reviewedText, en: reviewedText, it: reviewedText });
export type EntryLocalized = z.infer<typeof entryLocalized>;

/**
 * An Article (GLOSSARY: Article). `image` is passed in so the content
 * config can use Astro's `image()` helper while tests use a plain string.
 */
export function articleSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    workTitle: text,
    originalLanguage: z.enum(LANGUAGES),
    outlet: text,
    // https only: rejects http:, javascript: and relative addresses.
    url: z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
    date: z.iso.date(),
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    image: image.optional(),
    // Sub-categories later (Reportage, Analyse); absent, the Card shows the
    // Section name.
    kicker: entryLocalized.optional(),
  });
}

/**
 * A Clip (GLOSSARY: Clip): one of Elena's Télé videos. Structurally
 * identical to an Article plus a required duration, but its own named
 * schema (not a reuse of articleSchema) since the two Entry kinds are
 * expected to diverge (spec: tele-section, design.md). `image` is passed in
 * so the content config can use Astro's `image()` helper while tests use a
 * plain string.
 */
export function clipSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    workTitle: text,
    originalLanguage: z.enum(LANGUAGES),
    outlet: text,
    // https only: rejects http:, javascript: and relative addresses.
    url: z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
    date: z.iso.date(),
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    image: image.optional(),
    // Radio-Canada's own category (e.g. "Société"), recorded per Clip so
    // the Card shows it instead of the Section name.
    kicker: entryLocalized.optional(),
    durationMinutes: z.number().int().positive(),
  });
}

/**
 * A Direct (GLOSSARY: Direct): one of Elena's live TV hits, self-hosted and
 * played inline through video.js (reverses ADR-0007/0009 for this one Entry
 * kind — no platform hosts these, so there is nothing to embed or link out
 * to). Structurally close to a Clip, but with no `url` (nothing to link
 * out to) and no `durationMinutes` (video.js already shows the real
 * duration; rounding it to a whole minute would just duplicate that, off by
 * a few seconds). `image` is passed in so the content config can use
 * Astro's `image()` helper while tests use a plain string.
 */
export function directSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    workTitle: text,
    outlet: text,
    date: z.iso.date(),
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    // Radio-Canada's own category (e.g. "Société"), recorded per Direct so
    // the Card shows it instead of the Section name.
    kicker: entryLocalized.optional(),
    // The poster frame shown before playback.
    image: image.optional(),
    // Root-relative path to the self-hosted file (public/videos/…), never a
    // full address: it must always resolve on our own origin.
    video: z
      .string()
      .regex(/^\/videos\/directs\/[a-z0-9-]+\.mp4$/, "must be /videos/directs/<slug>.mp4"),
    // The encoded file's real pixel size, so the player reserves the right
    // aspect ratio before playback (a vertical phone recording and a
    // landscape one need different boxes) instead of jumping once its
    // metadata loads.
    videoWidth: z.number().int().positive(),
    videoHeight: z.number().int().positive(),
  });
}

// 22 base62 characters: the shape of a real Spotify id, e.g. in
// https://open.spotify.com/show/7Dx5Ohw7KHnhgQGWOVKqP7. Validating the shape
// and building the embed address from it ourselves (spec: balados-section)
// means a bad value in content data can never point the embed at another
// origin.
const spotifyId = z.string().regex(/^[0-9A-Za-z]{22}$/, "must be a 22-character Spotify id");

/**
 * An Episode (GLOSSARY: Episode): one instalment of a Show, played through
 * Spotify's own player. Not an Entry of its own — it only ever appears
 * nested inside its Show, newest first.
 */
const episodeSchema = z.object({
  title: text,
  date: z.iso.date(),
  durationMinutes: z.number().int().positive(),
  spotifyEpisodeId: spotifyId,
  description: entryLocalized,
});
export type Episode = z.infer<typeof episodeSchema>;

/**
 * A Show (GLOSSARY: Show): one of Elena's podcasts, holding its Episodes,
 * each played through Spotify's own player (ADR-0009). `image` is passed in
 * so the content config can use Astro's `image()` helper while tests use a
 * plain string.
 */
export function showSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    title: text,
    spotifyShowId: spotifyId,
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    image: image.optional(),
    // The language(s) a Visitor actually hears, shown as a subtitle under
    // the Show's title — distinct from the site's own fr/en/it Languages.
    languages: entryLocalized,
    // Newest first, as Spotify itself lists them. At least one: a Show with
    // none would have nothing to play.
    episodes: z.array(episodeSchema).min(1),
  });
}

/**
 * An Appearance (GLOSSARY: Appearance): one segment where Elena appears on
 * a Station. Not an Entry of its own — it only ever appears nested inside
 * its Station, newest first. Holds exactly one of a Spotify embed (played
 * through Spotify's own player, like an Episode) or an external link
 * (opened in a new tab) — never both, never neither, since Radio-Canada
 * exposes no embed of any kind (checked: no iframe/oEmbed, and its show is
 * not on Spotify) while CIBL/CKUT will embed like Balados does. Shown
 * dérouable like an Episode either way: an embed reveals its player, a
 * link reveals a "Listen here" button instead (spec: radio-section).
 */
const appearanceSchema = z
  .object({
    title: text,
    // The émission (e.g. "Phare Ouest"), distinct from the Station (the
    // broadcaster carrying it).
    show: text,
    date: z.iso.date(),
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    spotifyEpisodeId: spotifyId.optional(),
    // https only: rejects http:, javascript: and relative addresses.
    url: z.url({ protocol: /^https$/, hostname: z.regexes.domain }).optional(),
  })
  .superRefine((value, ctx) => {
    const hasEmbed = value.spotifyEpisodeId !== undefined;
    const hasLink = value.url !== undefined;
    if (hasEmbed === hasLink) {
      ctx.addIssue({
        code: "custom",
        path: ["spotifyEpisodeId"],
        message: hasEmbed
          ? "an Appearance cannot have both a spotifyEpisodeId and a url"
          : "an Appearance needs either a spotifyEpisodeId or a url",
      });
    }
  });
export type Appearance = z.infer<typeof appearanceSchema>;

/**
 * A Station (GLOSSARY: Station): a radio broadcaster Elena appears on,
 * holding its Appearances. Unlike a Show, a Station MAY have zero
 * Appearances — it can be Published before it has any, so the Section
 * does not wait on every Station having real content. `image` is passed in
 * so the content config can use Astro's `image()` helper while tests use a
 * plain string.
 */
export function stationSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    title: text,
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    image: image.optional(),
    // The Station's own site; its cover image links here, in a new tab.
    url: z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
    // The language(s) a Visitor actually hears, shown as a subtitle under
    // the Station's title — distinct from the site's own fr/en/it Languages.
    languages: entryLocalized,
    // Newest first. Unlike a Show's Episodes, zero is valid: a Station can
    // exist before it has its first real Appearance (spec: radio-section).
    appearances: z.array(appearanceSchema),
  });
}

/**
 * A Post (GLOSSARY: Post): one of Elena's Instagram posts or reels, shown
 * in the Web Section. Unlike the embed-widget first pass, a Post stores its
 * own thumbnail (like a Photo), shown at its own aspect ratio, uncropped.
 * `image` is passed in so the content config can use Astro's `image()`
 * helper while tests use a plain string.
 */
export function postSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    // https only, and restricted to Instagram: where the Post links out to.
    url: z.url({ protocol: /^https$/, hostname: /^(www\.)?instagram\.com$/ }),
    // The caption as Elena posted it, kept in its Original language
    // (spec: ADR-0006) rather than translated.
    workTitle: text,
    image: image.optional(),
    // An absent Description becomes {} so each missing Language is
    // reported under its own path, not as one "description" error.
    description: z.preprocess((value) => value ?? {}, entryLocalized),
  });
}

interface Ordered {
  id: string;
  order: number;
}

/** Fails when two Entries of a Section share an Order. */
export function assertUniqueOrder(entries: readonly Ordered[]): void {
  const seen = new Map<number, string>();
  for (const { id, order } of entries) {
    const other = seen.get(order);
    if (other !== undefined) {
      throw new Error(`Entries "${other}" and "${id}" share Order ${order}: each needs its own`);
    }
    seen.set(order, id);
  }
}

/** The Outlet's path segment: "Télé-Québec" → "tele-quebec". */
export function outletSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Fails when an Outlet name gives no path (no Latin letters or digits), or
 * when two differently written names share one.
 */
export function assertDistinctOutletSlugs(names: readonly string[]): void {
  const seen = new Map<string, string>();
  for (const name of names) {
    const slug = outletSlug(name);
    if (slug === "") {
      throw new Error(
        `Outlet "${name}" gives an empty path: spell it with Latin letters or digits`,
      );
    }
    const other = seen.get(slug);
    if (other !== undefined && other !== name) {
      throw new Error(
        `Outlets "${other}" and "${name}" share the path "${slug}": spell them alike`,
      );
    }
    seen.set(slug, name);
  }
}

/** Published Entries only, in Elena's Order. The one place Drafts are dropped. */
export function publishedInOrder<E extends { status: string; order: number }>(
  entries: readonly E[],
): E[] {
  return entries.filter((e) => e.status === "published").sort((a, b) => a.order - b.order);
}

/**
 * Published Entries only, newest Date first. For Entry kinds with a Date of
 * their own (Articles, Clips, Substack posts) — unlike `publishedInOrder`,
 * which Entry kinds without one (Shows, Stations, Posts, Photos) still use.
 * ISO dates (YYYY-MM-DD) sort correctly as plain strings.
 */
export function publishedByDate<E extends { status: string; date: string }>(
  entries: readonly E[],
): E[] {
  return entries
    .filter((e) => e.status === "published")
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** A Section's Preview on the Main page (GLOSSARY: Preview). */
export function previewOf<E>(entries: readonly E[]): E[] {
  return entries.slice(0, 3);
}

/**
 * A Substack Post (GLOSSARY: Subsection "Substack", under Art): one of
 * Elena's imported Substack posts, shown as a Card (like an Article) —
 * title, Description, date, cover image, linking out to Substack. Its own
 * schema, not a reuse of articleSchema, since the two are expected to
 * diverge (no Outlet filter, no Original language here).
 */
export function substackPostSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    workTitle: text,
    url: z.url({ protocol: /^https$/, hostname: /(^|\.)substack\.com$/ }),
    date: z.iso.date(),
    description: z.preprocess((value) => value ?? {}, entryLocalized),
    image: image.optional(),
  });
}

/**
 * A Collaboration (GLOSSARY: Subsection "Collaborations", under Art): an
 * outside project Elena contributed to (a zine, an exhibition…), shown as a
 * Card like an Article. Its own schema, not a reuse of substackPostSchema,
 * since the url here is not restricted to one domain — it may point at a
 * copy hosted on this site, as it does for a zine with no site of its own.
 * Description is optional, unlike an Article's: the work speaks for itself
 * on its own cover, with no Elena-drafted blurb required.
 */
export function collaborationSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    workTitle: text,
    url: z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
    date: z.iso.date(),
    description: entryLocalized.optional(),
    image: image.optional(),
  });
}

/**
 * A Photo (GLOSSARY: Subsection "Modèle vivant", under Art): one life-model
 * photo in a Pinterest-style grid. `image` is required — unlike every other
 * Entry kind, a Photo with no image has nothing to show.
 */
export function photoSchema<I extends z.ZodType>(image: I) {
  return z.object({
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    image,
    caption: entryLocalized.optional(),
  });
}
