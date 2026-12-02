import { queryOptions } from '@tanstack/react-query';
import { fetchBookedEvents, type CalendarEvent } from '@/utils/calendar';

// New bookings land in Google Calendar at any time; the open form picks them up this often.
const REFRESH_MS = 2 * 60 * 1000;

/**
 * Booked stays for the date picker. Starts from the events the server island just rendered,
 * trusts them for a minute (no refetch on mount) and refreshes every two minutes after.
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
    // The island renders per request, so its data is fresh when the form mounts.
    staleTime: 60_000,
    refetchInterval: REFRESH_MS,
  });
