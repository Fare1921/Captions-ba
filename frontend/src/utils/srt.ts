import type { Cue } from "../types";

// "00:01:02,500" -> 62.5 seconds
function toSeconds(time: string): number {
  const [hms, ms] = time.split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + Number(ms) / 1000;
}

// Turns the text of a .srt file into an array of cues.
// Returns an empty array if the text is not a valid .srt file.
export function parseSrt(text: string): Cue[] {
  const blocks = text.trim().replace(/\r/g, "").split(/\n\s*\n/);
  const cues: Cue[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const timing = lines[1]?.split(" --> ");
    if (lines.length < 3 || !timing || timing.length !== 2) return [];

    cues.push({
      start: toSeconds(timing[0].trim()),
      end: toSeconds(timing[1].trim()),
      text: lines.slice(2).join("\n"),
    });
  }

  return cues;
}

// Returns the YouTube video id from a link, or null if it is not a YouTube link.
export function getYoutubeId(url: string): string | null {
  try {
    const link = new URL(url);
    if (link.hostname === "youtu.be") return link.pathname.slice(1);
    if (link.hostname.includes("youtube.com")) return link.searchParams.get("v");
    return null;
  } catch {
    return null;
  }
}