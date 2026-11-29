import type { APIRoute } from 'astro';
import { getBookedEvents } from '../../utils/booked-events';

export const prerender = false;

/** Booked stays for the booking calendar. Takes no input: the feed is fixed on the server. */
export const GET: APIRoute = async () => {
  const events = await getBookedEvents();
  return Response.json(
    events.map(({ start, end, summary }) => ({
      start: start.toISOString(),
      end: end.toISOString(),
      summary,
    })),
    { headers: { 'Cache-Control': 'no-store' } }
  );
};
