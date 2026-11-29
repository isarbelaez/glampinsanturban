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
    queryFn: ({ signal }) => fetchBookedEvents(signal),
    initialData: initialEvents,
    initialDataUpdatedAt: 0,
    refetchInterval: REFRESH_MS,
  });
