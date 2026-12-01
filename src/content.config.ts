// Content collections. Text blocks and Entries are local JSON files for now;
// build step 3 swaps these loaders for ones reading Supabase, and the pages
// stay unchanged.
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { textBlockSchema } from "./lib/text-blocks";
import {
  articleSchema,
  clipSchema,
  collaborationSchema,
  directSchema,
  photoSchema,
  postSchema,
  showSchema,
  stationSchema,
  substackPostSchema,
} from "./lib/entries";

// Tests point this at tests/fixtures/entries/<case>/ to build with known
// Drafts (tests/invariants/drafts.test.ts). Never set in a real build.
const ENTRIES_DIR = process.env.ENTRIES_DIR ?? "src/data/entries";

const textBlocks = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/data/text-blocks" }),
  schema: textBlockSchema,
});

const articles = defineCollection({
  loader: file(`${ENTRIES_DIR}/articles.json`),
  schema: ({ image }) => articleSchema(image()),
});

const balados = defineCollection({
  loader: file(`${ENTRIES_DIR}/balados.json`),
  schema: ({ image }) => showSchema(image()),
});

const radio = defineCollection({
  loader: file(`${ENTRIES_DIR}/radio.json`),
  schema: ({ image }) => stationSchema(image()),
});

const tele = defineCollection({
  loader: file(`${ENTRIES_DIR}/tele.json`),
  schema: ({ image }) => clipSchema(image()),
});

const teleDirects = defineCollection({
  loader: file(`${ENTRIES_DIR}/tele-directs.json`),
  schema: ({ image }) => directSchema(image()),
});

const web = defineCollection({
  loader: file(`${ENTRIES_DIR}/web.json`),
  schema: ({ image }) => postSchema(image()),
});

const artSubstack = defineCollection({
  loader: file(`${ENTRIES_DIR}/art-substack.json`),
  schema: ({ image }) => substackPostSchema(image()),
});

const artModeleVivant = defineCollection({
  loader: file(`${ENTRIES_DIR}/art-modele-vivant.json`),
  schema: ({ image }) => photoSchema(image()),
});

const artCollaborations = defineCollection({
  loader: file(`${ENTRIES_DIR}/art-collaborations.json`),
  schema: ({ image }) => collaborationSchema(image()),
});

export const collections = {
  textBlocks,
  articles,
  balados,
  radio,
  tele,
  teleDirects,
  web,
  artSubstack,
  artModeleVivant,
  artCollaborations,
};
