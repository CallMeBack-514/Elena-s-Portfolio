// The real Station data, read raw so E2E tests can assert against whatever
// Elena's current Stations are, rather than hard-coding titles that change.
import { readFileSync } from "node:fs";

export interface RawAppearance {
  title: string;
  show: string;
  date: string;
  description: Record<"fr" | "en" | "it", { value: string }>;
  spotifyEpisodeId?: string;
  url?: string;
}

export interface RawStation {
  id: string;
  status: "published" | "draft";
  order: number;
  title: string;
  description: Record<"fr" | "en" | "it", { value: string }>;
  url: string;
  appearances: RawAppearance[];
  image?: string;
}

export function stations(file = "src/data/entries/radio.json"): RawStation[] {
  return JSON.parse(readFileSync(file, "utf8")) as RawStation[];
}

/** Published Stations in Elena's Order, as every list shows them. */
export function publishedStations(file?: string): RawStation[] {
  return stations(file)
    .filter((s) => s.status === "published")
    .sort((a, b) => a.order - b.order);
}
