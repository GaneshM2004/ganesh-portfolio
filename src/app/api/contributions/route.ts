import snapshot from "@/lib/calendar-snapshot.json";
import { parseCalendar } from "@/lib/contributions";

export async function GET() {
  try {
    const response = await fetch("https://github.com/users/GaneshM2004/contributions", {
      headers: { "Accept-Language": "en" },
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) throw new Error("Calendar unavailable");
    return Response.json({ calendar: parseCalendar(await response.text()), saved: false }, {
      headers: { "Cache-Control": "public, max-age=900, s-maxage=21600, stale-while-revalidate=86400" },
    });
  } catch {
    // The client keeps a verified snapshot for offline and rate-limited visits.
    return Response.json({ calendar: snapshot, saved: true }, { headers: { "Cache-Control": "no-store" } });
  }
}
