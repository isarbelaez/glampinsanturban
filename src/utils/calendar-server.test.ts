import { describe, expect, it } from 'vitest';
import { parseIcsEvents } from './calendar-server';

const ics = (events: string) =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//test//EN', events, 'END:VCALENDAR'].join('\r\n');

const event = (uid: string, start: string, end: string, summary?: string) =>
  [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    ...(summary ? [`SUMMARY:${summary}`] : []),
    'END:VEVENT',
  ].join('\r\n');

describe('parseIcsEvents', () => {
  const now = new Date(Date.UTC(2026, 11, 1));

  it('reads booked stays with their dates and summary', () => {
    const events = parseIcsEvents(ics(event('a', '20261210', '20261212', 'Reserva Laura')), now);
    expect(events).toHaveLength(1);
    expect(events[0].summary).toBe('Reserva Laura');
    expect(events[0].start.toISOString().slice(0, 10)).toBe('2026-12-10');
    expect(events[0].end.toISOString().slice(0, 10)).toBe('2026-12-12');
  });

  it('names events without a summary "Reserva"', () => {
    expect(parseIcsEvents(ics(event('b', '20261215', '20261216')), now)[0].summary).toBe('Reserva');
  });

  it('drops stays that ended more than 30 days ago', () => {
    const events = parseIcsEvents(
      ics(
        [event('old', '20261001', '20261003'), event('new', '20261120', '20261122')].join('\r\n')
      ),
      now
    );
    expect(events.map((e) => e.start.toISOString().slice(0, 10))).toEqual(['2026-11-20']);
  });
});
