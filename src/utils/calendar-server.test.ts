import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ical from 'node-ical';
import { cachedIcsEvents, fetchIcsEvents, parseIcsEvents } from './calendar-server';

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
  afterEach(() => vi.restoreAllMocks());

  it('reads booked stays with only their dates, never the private title', () => {
    const events = parseIcsEvents(ics(event('a', '20261210', '20261212', 'Reserva Laura')), now);
    expect(events).toHaveLength(1);
    expect(Object.keys(events[0]).sort()).toEqual(['end', 'start']);
    expect(JSON.stringify(events)).not.toContain('Laura');
    expect(events[0].start.toISOString().slice(0, 10)).toBe('2026-12-10');
    expect(events[0].end.toISOString().slice(0, 10)).toBe('2026-12-12');
  });

  it('drops events with invalid dates instead of throwing', () => {
    vi.spyOn(ical, 'parseICS').mockReturnValue({
      bad: { type: 'VEVENT', start: new Date('nope'), end: new Date('2026-12-12') },
      good: { type: 'VEVENT', start: new Date('2026-12-10'), end: new Date('2026-12-12') },
    } as unknown as ical.CalendarResponse);
    const events = parseIcsEvents('ignored', now);
    expect(events.map((e) => e.start.toISOString().slice(0, 10))).toEqual(['2026-12-10']);
    expect(() => events.map((e) => e.end.toISOString())).not.toThrow();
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

  it('rejects an oversized feed by its declared length', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(ics(event('a', '20261210', '20261212')), {
            headers: { 'content-length': String(3 * 1024 * 1024) },
          })
      )
    );
    await expect(fetchIcsEvents(url)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });

  it('rejects an oversized feed by what it actually sends', async () => {
    const huge = ics(event('a', '20261210', '20261212')) + ' '.repeat(2 * 1024 * 1024 + 1);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(huge))
    );
    await expect(fetchIcsEvents(url)).resolves.toEqual([]);
    expectOneWarningWithoutUrl();
  });
});

describe('cachedIcsEvents', () => {
  const url = 'https://calendar.example/secret-token/basic.ics';
  const feed = ics(event('a', '20261210', '20261212', 'Reserva Laura'));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(Date.UTC(2026, 11, 1)));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('serves repeat calls within the TTL from one upstream fetch', async () => {
    const fetchMock = vi.fn(async () => new Response(feed));
    vi.stubGlobal('fetch', fetchMock);
    const get = cachedIcsEvents();
    await get(url);
    vi.advanceTimersByTime(59_000);
    const events = await get(url);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(events).toHaveLength(1);
    vi.advanceTimersByTime(2_000);
    await get(url);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shares one in-flight fetch between concurrent calls', async () => {
    const fetchMock = vi.fn(async () => new Response(feed));
    vi.stubGlobal('fetch', fetchMock);
    const get = cachedIcsEvents();
    const [a, b] = await Promise.all([get(url), get(url)]);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(a).toEqual(b);
  });

  it('retries a failed feed after a short delay, not the full TTL', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('nope', { status: 503 }))
      .mockResolvedValue(new Response(feed));
    vi.stubGlobal('fetch', fetchMock);
    const get = cachedIcsEvents();
    await expect(get(url)).resolves.toEqual([]);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain('secret-token');
    await get(url);
    expect(fetchMock).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(11_000);
    await expect(get(url)).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
