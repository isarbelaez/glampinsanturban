import ical from 'node-ical';
import type { CalendarEvent } from './calendar';

// Stays that ended within this window still count, so an ongoing stay keeps its days blocked.
const KEEP_PAST_DAYS = 30;

/** Booked stays from an ICS feed: every VEVENT with dates, minus the ones that ended long ago. */
export function parseIcsEvents(text: string, now = new Date()): CalendarEvent[] {
  const since = new Date(now);
  since.setDate(since.getDate() - KEEP_PAST_DAYS);

  return Object.values(ical.parseICS(text))
    .filter(
      (entry): entry is ical.VEvent =>
        entry?.type === 'VEVENT' && !!(entry as ical.VEvent).start && !!(entry as ical.VEvent).end
    )
    .map((vevent) => {
      const summary = vevent.summary as unknown;
      return {
        start: new Date(vevent.start as Date),
        end: new Date(vevent.end as Date),
        summary:
          typeof summary === 'string'
            ? summary
            : ((summary as { val?: string } | undefined)?.val ?? 'Reserva'),
      };
    })
    .filter((event) => event.end > since);
}

/**
 * Downloads and parses an ICS feed. Never throws and gives up after `timeoutMs`: booking must
 * keep working without the calendar, so any failure means "no booked stays" plus a warning.
 */
export async function fetchIcsEvents(url: string, timeoutMs = 5000): Promise<CalendarEvent[]> {
  try {
    // Google caches the feed; the timestamp asks for the current version.
    const separator = url.includes('?') ? '&' : '?';
    const response = await fetch(`${url}${separator}t=${Date.now()}`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`Calendar returned ${response.status}`);
    return parseIcsEvents(await response.text());
  } catch (error) {
    // The feed URL is a secret: keep it out of the log.
    const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.warn(
      'Booking calendar unavailable, showing all dates open:',
      reason.replaceAll(url, '[CALENDAR_ICS_URL]')
    );
    return [];
  }
}
