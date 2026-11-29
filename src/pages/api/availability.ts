import type { APIRoute } from 'astro';
import { getBookedEvents } from '../../utils/booked-events';

export const prerender = false;

/**
 * Booked stays for the booking calendar: dates only, no titles. Takes no input (the feed is
 * fixed on the server), so the edge can share one response between visitors for a minute.
 */
export const GET: APIRoute = async () => {
  const events = await getBookedEvents();
  return Response.json(
    events.map(({ start, end }) => ({ start: start.toISOString(), end: end.toISOString() })),
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
  );
};
