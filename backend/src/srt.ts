
const TIMING_LINE =
  /^(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})$/;

// Converts SRT timestamp to milliseconds.
function toMilliseconds(time: string): number {
  const [hours, minutes, rest] = time.split(":");
  const [seconds, milliseconds] = rest.split(",");

  return (
    Number(hours) * 3600000 +
    Number(minutes) * 60000 +
    Number(seconds) * 1000 +
    Number(milliseconds)
  );
}

export function isValidSrt(text: string): boolean {
  if (text.trim() === "") return false;

  const blocks = text.trim().replace(/\r/g, "").split(/\n\s*\n/);

  for (const block of blocks) {
    const lines = block.split("\n");

    if (lines.length < 3) return false;
    if (!/^\d+$/.test(lines[0].trim())) return false;

    const timing = TIMING_LINE.exec(lines[1].trim());

    if (!timing) return false;

    const start = toMilliseconds(timing[1]);
    const end = toMilliseconds(timing[2]);

    if (end <= start) return false;
  }

  return true;
}
