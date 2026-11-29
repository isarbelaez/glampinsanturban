import ical from 'node-ical';
import type { CalendarEvent } from './calendar';

// Stays that ended within this window still count, so an ongoing stay keeps its days blocked.
const KEEP_PAST_DAYS = 30;
// A real booking feed is a few KB; anything this big is not one and is not worth parsing.
const MAX_FEED_BYTES = 2 * 1024 * 1024;

/**
 * Booked stays from an ICS feed: only their dates, minus the ones that ended long ago.
 * Event titles are private (they may name guests), so they are never read.
 */
export function parseIcsEvents(text: string, now = new Date()): CalendarEvent[] {
  const since = new Date(now);
  since.setDate(since.getDate() - KEEP_PAST_DAYS);

  return Object.values(ical.parseICS(text))
    .filter(
      (entry): entry is ical.VEvent =>
        entry?.type === 'VEVENT' && !!(entry as ical.VEvent).start && !!(entry as ical.VEvent).end
    )
    .map((vevent) => ({
      start: new Date(vevent.start as Date),
      end: new Date(vevent.end as Date),
    }))
    .filter(
      (event) =>
        !Number.isNaN(event.start.getTime()) &&
        !Number.isNaN(event.end.getTime()) &&
        event.end > since
    );
}

/** Downloads and parses an ICS feed; throws on any failure. */
async function downloadIcsEvents(url: string, timeoutMs: number): Promise<CalendarEvent[]> {
  // Google caches the feed; the timestamp asks for the current version.
  const separator = url.includes('?') ? '&' : '?';
  const response = await fetch(`${url}${separator}t=${Date.now()}`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Calendar returned ${response.status}`);
  if (Number(response.headers.get('content-length')) > MAX_FEED_BYTES) {
    throw new Error('Calendar feed is too large');
  }
  // shortcut: the body is buffered before the size check, bounded only by the timeout; stream it if feeds grow.
  const text = await response.text();
  if (text.length > MAX_FEED_BYTES) throw new Error('Calendar feed is too large');
  return parseIcsEvents(text);
}

function warnUnavailable(error: unknown, url: string) {
  // The feed URL is a secret: keep it out of the log.
  const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.warn(
    'Booking calendar unavailable, showing all dates open:',
    reason.replaceAll(url, '[CALENDAR_ICS_URL]')
  );
}

/**
 * Downloads and parses an ICS feed. Never throws and gives up after `timeoutMs`: booking must
 * keep working without the calendar, so any failure means "no booked stays" plus a warning.
 */
export async function fetchIcsEvents(url: string, timeoutMs = 5000): Promise<CalendarEvent[]> {
  try {
    return await downloadIcsEvents(url, timeoutMs);
  } catch (error) {
    warnUnavailable(error, url);
    return [];
  }
}

/**
 * Like fetchIcsEvents, but every caller of the returned function shares one in-memory result:
 * a good feed is reused for `ttlMs`, a failed one is retried after `retryMs`, and concurrent
 * calls wait on the same request. Keeps anonymous traffic from reaching Google one-to-one.
 */
export function cachedIcsEvents(ttlMs = 60_000, retryMs = 10_000, timeoutMs = 5000) {
  let entry: { expires: number; events: Promise<CalendarEvent[]> } | undefined;

  return (url: string): Promise<CalendarEvent[]> => {
    if (entry && Date.now() < entry.expires) return entry.events;
    // Infinity while in flight, so concurrent calls reuse it; the timeout bounds how long.
    const next = { expires: Infinity, events: Promise.resolve<CalendarEvent[]>([]) };
    next.events = downloadIcsEvents(url, timeoutMs).then(
      (events) => {
        next.expires = Date.now() + ttlMs;
        return events;
      },
      (error: unknown) => {
        warnUnavailable(error, url);
        next.expires = Date.now() + retryMs;
        return [];
      }
    );
    entry = next;
    return next.events;
  };
}
