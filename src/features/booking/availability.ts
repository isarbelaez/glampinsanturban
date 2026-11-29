import { queryOptions } from '@tanstack/react-query';
import { fetchBookedEvents, type CalendarEvent } from '@/utils/calendar';

// New bookings land in Google Calendar at any time; the open form picks them up this often.
const REFRESH_MS = 2 * 60 * 1000;

/**
 * Booked stays for the date picker. Starts from the events the page was built with and
 * refetches right away (that data is old by then) and every two minutes after.
 */
export const availabilityQuery = (initialEvents: CalendarEvent[]) =>
  queryOptions({
    queryKey: ['availability'],
    // A failed refresh keeps the last events on screen; the calendar never blocks booking.
    queryFn: ({ signal }) =>
      fetchBookedEvents(signal).catch((error: unknown) => {
        console.warn('Availability refresh failed, keeping the last known dates:', error);
        throw error;
      }),
    retry: 1,
    initialData: initialEvents,
    initialDataUpdatedAt: 0,
    refetchInterval: REFRESH_MS,
  });
