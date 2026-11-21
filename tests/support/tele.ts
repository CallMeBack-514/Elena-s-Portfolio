// The real Clip data, read raw so E2E tests can assert against whatever
// Elena's current Clips are, rather than hard-coding titles that change.
import { readFileSync } from "node:fs";

export interface RawClip {
  id: string;
  status: "published" | "draft";
  order: number;
  workTitle: string;
  originalLanguage: "fr" | "en" | "it";
  outlet: string;
  url: string;
  date: string;
  durationMinutes: number;
  kicker?: Record<"fr" | "en" | "it", { value: string }>;
  description: Record<"fr" | "en" | "it", { value: string }>;
  image?: string;
}

export function clips(file = "src/data/entries/tele.json"): RawClip[] {
  return JSON.parse(readFileSync(file, "utf8")) as RawClip[];
}

/** Published Clips in Elena's Order, as every list shows them. */
export function publishedClips(file?: string): RawClip[] {
  return clips(file)
    .filter((c) => c.status === "published")
    .sort((a, b) => a.order - b.order);
}
