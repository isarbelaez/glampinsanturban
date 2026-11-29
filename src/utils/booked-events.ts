import { CALENDAR_ICS_URL } from 'astro:env/server';
import type { CalendarEvent } from './calendar';
import { fetchIcsEvents } from './calendar-server';

/**
 * Booked stays from the private Google Calendar. Server only: the feed URL is a secret
 * (CALENDAR_ICS_URL) and must never reach the browser.
 */
export async function getBookedEvents(): Promise<CalendarEvent[]> {
  if (!CALENDAR_ICS_URL) {
    console.warn('CALENDAR_ICS_URL is not set: availability is shown as fully open.');
    return [];
  }
  return fetchIcsEvents(CALENDAR_ICS_URL);
}
