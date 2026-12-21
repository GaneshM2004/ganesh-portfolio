export type Calendar = {
  from: string;
  to: string;
  activity: Record<string, { count: number; level: number }>;
};

export const dayMs = 86_400_000;

// GitHub publishes the date and intensity on each cell and the count in its linked tooltip.
export function parseCalendar(html: string): Calendar {
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")));
  }
  const days = new Map<string, number>();
  const activity: Calendar["activity"] = {};
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    const level = Number(cell.match(/data-level="([0-4])"/)?.[1]);
    const count = counts.get(id ?? "");
    if (!date || count === undefined || !Number.isInteger(count) || !Number.isInteger(level)) {
      throw new Error("Incomplete contribution cell");
    }
    days.set(date, count);
    if (count) activity[date] = { count, level };
  }

  const dates = [...days.keys()].sort();
  const from = dates[0], to = dates[dates.length - 1];
  const total = [...days.values()].reduce((sum, count) => sum + count, 0);
  const heading = html.match(/([\d,]+)\s+contributions?\s+in the last year/i)?.[1];
  if (days.size < 365 || days.size > 372 || Date.parse(to) - Date.parse(from) !== (days.size - 1) * dayMs ||
      (heading && Number(heading.replaceAll(",", "")) !== total)) {
    throw new Error("Unexpected GitHub calendar");
  }
  return { from, to, activity };
}
