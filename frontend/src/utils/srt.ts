
import type { Cue } from "../types";

// "00:01:02,500" -> 62.5 seconds
function toSeconds(time: string): number {
  const [hms, ms] = time.split(",");
  const [h, m, s] = hms.split(":").map(Number);

  return h * 3600 + m * 60 + s + Number(ms) / 1000;
}

// Converts SRT text into an array of cues.
// Returns an empty array if the SRT file is invalid.
export function parseSrt(text: string): Cue[] {
  if (text.trim() === "") return [];

  const blocks = text.trim().replace(/\r/g, "").split(/\n\s*\n/);
  const cues: Cue[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");

    if (lines.length < 3) return [];
    if (!/^\d+$/.test(lines[0].trim())) return [];

    const timing = lines[1]?.trim().match(
      /^(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})$/
    );

    if (!timing) return [];

    const start = toSeconds(timing[1]);
    const end = toSeconds(timing[2]);

    // End time must be greater than start time.
    if (end <= start) return [];

    cues.push({
      start,
      end,
      text: lines.slice(2).join("\n"),
    });
  }

  return cues;
}

// Returns the YouTube video id from a link,
// or null if it is not a YouTube link.
export function getYoutubeId(url: string): string | null {
  try {
    const link = new URL(url);

    if (link.hostname === "youtu.be") {
      return link.pathname.slice(1);
    }

    if (link.hostname.includes("youtube.com")) {
      return link.searchParams.get("v");
    }

    return null;
  } catch {
    return null;
  }
}
