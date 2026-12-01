// Reading content in pages. The only module that knows where Text blocks
// and Entries come from: build step 3 changes the collections' loaders, not
// this API.
import { getCollection, getEntry } from "astro:content";
import type { Language, Section } from "./languages";
import type { Localized, TextBlock, TextBlockOf } from "./text-blocks";
import {
  assertDistinctOutletSlugs,
  assertUniqueOrder,
  previewOf,
  publishedByDate,
  publishedInOrder,
  type EntryLocalized,
} from "./entries";

export async function textBlock<B extends TextBlock["block"]>(id: B): Promise<TextBlockOf<B>> {
  const entry = await getEntry("textBlocks", id);
  if (!entry || entry.data.block !== id) {
    throw new Error(`Text block "${id}" is missing: add src/data/text-blocks/${id}.json`);
  }
  return entry.data as TextBlockOf<B>;
}

/** A localized value in one Language. */
export function inLang(field: Localized | EntryLocalized, lang: Language): string {
  return field[lang].value;
}

export type Article = Awaited<ReturnType<typeof articles>>[number];

async function articles() {
  const all = (await getCollection("articles")).map((entry) => ({ ...entry.data, id: entry.id }));
  // Checked across the whole Section, Drafts included, so a clash fails the
  // build even before it would be visible.
  assertUniqueOrder(all);
  assertDistinctOutletSlugs(all.map((a) => a.outlet));
  return all;
}

/**
 * A Section's Published Entries, newest Date first. Sections without
 * Entries yet (Télé, Balados, Art until 2b-2; Thèse always) have none.
 */
export async function publishedEntries(section: Section): Promise<Article[]> {
  if (section !== "articles") return [];
  return publishedByDate(await articles());
}

/** A Section's Preview on the Main page (GLOSSARY: Preview). */
export async function preview(section: Section): Promise<Article[]> {
  return previewOf(await publishedEntries(section));
}

export type Show = Awaited<ReturnType<typeof shows>>[number];

async function shows() {
  const all = (await getCollection("balados")).map((entry) => ({ ...entry.data, id: entry.id }));
  // Checked across the whole Section, Drafts included, so a clash fails the
  // build even before it would be visible.
  assertUniqueOrder(all);
  return all;
}

/**
 * Every Published Show, in Elena's Order (spec: balados-section). Unlike
 * `preview()`, this is not capped at three: Balados shows every Show in both
 * the Section page and the Main page's block.
 */
export async function publishedShows(): Promise<Show[]> {
  return publishedInOrder(await shows());
}

export type Station = Awaited<ReturnType<typeof stations>>[number];

async function stations() {
  const all = (await getCollection("radio")).map((entry) => ({ ...entry.data, id: entry.id }));
  // Checked across the whole Section, Drafts included, so a clash fails the
  // build even before it would be visible.
  assertUniqueOrder(all);
  return all;
}

/**
 * Every Published Station, in Elena's Order (spec: radio-section). Unlike
 * `preview()`, this is not capped at three: Radio shows every Station in
 * both the Section page and the Main page's block, including one with no
 * Appearances yet.
 */
export async function publishedStations(): Promise<Station[]> {
  return publishedInOrder(await stations());
}

export type Clip = Awaited<ReturnType<typeof clips>>[number];

async function clips() {
  const all = (await getCollection("tele")).map((entry) => ({ ...entry.data, id: entry.id }));
  // Checked across the whole Section, Drafts included, so a clash fails the
  // build even before it would be visible.
  assertUniqueOrder(all);
  assertDistinctOutletSlugs(all.map((c) => c.outlet));
  return all;
}

/** Every Published Clip, newest Date first (spec: tele-section). */
export async function publishedClips(): Promise<Clip[]> {
  return publishedByDate(await clips());
}

export type Direct = Awaited<ReturnType<typeof directs>>[number];

async function directs() {
  const all = (await getCollection("teleDirects")).map((entry) => ({
    ...entry.data,
    id: entry.id,
  }));
  // Checked across the whole Section, Drafts included, so a clash fails the
  // build even before it would be visible.
  assertUniqueOrder(all);
  return all;
}

/** Every Published Direct, newest Date first (Télé › Directs). */
export async function publishedDirects(): Promise<Direct[]> {
  return publishedByDate(await directs());
}

export type Post = Awaited<ReturnType<typeof posts>>[number];

async function posts() {
  const all = (await getCollection("web")).map((entry) => ({ ...entry.data, id: entry.id }));
  assertUniqueOrder(all);
  return all;
}

/** Every Published Post, in Elena's Order. */
export async function publishedPosts(): Promise<Post[]> {
  return publishedInOrder(await posts());
}

export type SubstackPost = Awaited<ReturnType<typeof substackPosts>>[number];

async function substackPosts() {
  const all = (await getCollection("artSubstack")).map((entry) => ({
    ...entry.data,
    id: entry.id,
  }));
  assertUniqueOrder(all);
  return all;
}

/** Every Published Substack Post, newest Date first (Art › Substack). */
export async function publishedSubstackPosts(): Promise<SubstackPost[]> {
  return publishedByDate(await substackPosts());
}

export type Photo = Awaited<ReturnType<typeof photos>>[number];

async function photos() {
  const all = (await getCollection("artModeleVivant")).map((entry) => ({
    ...entry.data,
    id: entry.id,
  }));
  assertUniqueOrder(all);
  return all;
}

/** Every Published Photo, in Elena's Order (Art › Modèle vivant). */
export async function publishedPhotos(): Promise<Photo[]> {
  return publishedInOrder(await photos());
}

export type Collaboration = Awaited<ReturnType<typeof collaborations>>[number];

async function collaborations() {
  const all = (await getCollection("artCollaborations")).map((entry) => ({
    ...entry.data,
    id: entry.id,
  }));
  assertUniqueOrder(all);
  return all;
}

/** Every Published Collaboration, newest Date first (Art › Collaborations). */
export async function publishedCollaborations(): Promise<Collaboration[]> {
  return publishedByDate(await collaborations());
}
