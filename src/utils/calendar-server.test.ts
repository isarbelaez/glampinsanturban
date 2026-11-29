import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ical from 'node-ical';
import { fetchIcsEvents, parseIcsEvents } from './calendar-server';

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

describe('fetchIcsEvents', () => {
  const url = 'https://calendar.example/secret-token/basic.ics';
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const expectOneWarningWithoutUrl = () => {
    expect(warn).toHaveBeenCalledOnce();
    expect(JSON.stringify(warn.mock.calls)).not.toContain('secret-token');
  };

  it('returns no events and warns when the feed answers with an error status', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 404 }))
    );
    await expect(fetchIcsEvents(url)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });

  it('returns no events and warns when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError(`fetch failed ${url}`)))
    );
    await expect(fetchIcsEvents(url)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });

  it('returns no events and warns when the body cannot be parsed', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not an ics feed'))
    );
    vi.spyOn(ical, 'parseICS').mockImplementation(() => {
      throw new Error('Invalid ICS');
    });
    await expect(fetchIcsEvents(url)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });

  it('gives up on a feed that never answers', async () => {
    // Behaves like real fetch: hangs until its signal aborts.
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
          })
      )
    );
    await expect(fetchIcsEvents(url, 20)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });
});
