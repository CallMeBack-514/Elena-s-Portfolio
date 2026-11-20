// The real Show data, read raw so E2E tests can assert against whatever
// Elena's current Shows are, rather than hard-coding titles that change.
import { readFileSync } from "node:fs";

export interface RawEpisode {
  title: string;
  date: string;
  durationMinutes: number;
  spotifyEpisodeId: string;
}

export interface RawShow {
  id: string;
  status: "published" | "draft";
  order: number;
  title: string;
  spotifyShowId: string;
  description: Record<"fr" | "en" | "it", { value: string }>;
  episodes: RawEpisode[];
  image?: string;
}

export function shows(file = "src/data/entries/balados.json"): RawShow[] {
  return JSON.parse(readFileSync(file, "utf8")) as RawShow[];
}

/** Published Shows in Elena's Order, as every list shows them. */
export function publishedShows(file?: string): RawShow[] {
  return shows(file)
    .filter((s) => s.status === "published")
    .sort((a, b) => a.order - b.order);
}
