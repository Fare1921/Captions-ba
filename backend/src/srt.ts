
const TIMING_LINE = /^\d{2}:\d{2}:\d{2},\d{3} --> \d{2}:\d{2}:\d{2},\d{3}$/;

export function isValidSrt(text: string): boolean {
  if (text.trim() === "") return false;

  const blocks = text.trim().replace(/\r/g, "").split(/\n\s*\n/);

  for (const block of blocks) {
    const lines = block.split("\n");
    if (lines.length < 3) return false;
    if (!/^\d+$/.test(lines[0].trim())) return false;
    if (!TIMING_LINE.test(lines[1].trim())) return false;
  }

  return true;
}
