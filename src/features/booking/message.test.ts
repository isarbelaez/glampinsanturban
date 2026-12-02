import { afterEach, describe, expect, it, vi } from 'vitest';
import { plansData } from '@/data/plans';
import { getCabin } from '@/data/cabins';
import { WHATSAPP_PHONE, whatsappUrl } from '@/lib/site';
import { buildBookingMessage, openWhatsApp } from './message';

const request = {
  nombre: 'Laura',
  apellido: 'Gómez',
  plan: 'santurban',
  cabana: 'el-cielo',
  personas: 2,
  dateRange: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) },
};

describe('buildBookingMessage', () => {
  it('lists the guest, stay and estimate for the WhatsApp request', () => {
    const plan = plansData.find((p) => p.slug === 'santurban');
    const message = buildBookingMessage(request, {
      plan,
      cabin: getCabin('el-cielo'),
      estimate: { nights: 2, perNight: 295000, total: 590000, deposit: 295000 },
    });
    expect(message).toContain('*Nombre:* Laura Gómez');
    expect(message).toContain('*Cabaña:* Cabaña El Cielo');
    expect(message).toContain(`*Plan:* ${plan!.title}`);
    expect(message).toContain('*Personas:* 2');
    expect(message).toContain(`*Llegada:* ${request.dateRange.from.toLocaleDateString()}`);
    expect(message).toMatch(/\*Estimado:\* .*590\.000 \(2 noche\(s\)\)/);
  });

  it('says "Por definir" without a cabin and leaves out the estimate when there is none', () => {
    const message = buildBookingMessage(
      { ...request, cabana: '' },
      { plan: undefined, cabin: undefined, estimate: null }
    );
    expect(message).toContain('*Cabaña:* Por definir');
    expect(message).toContain('*Plan:* santurban');
    expect(message).not.toContain('Estimado');
  });
});

describe('whatsappUrl', () => {
  it('opens a chat with the glamping number and an optional text', () => {
    expect(whatsappUrl()).toBe(`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}`);
    expect(whatsappUrl('Hola ñandú')).toBe(
      `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=Hola%20%C3%B1and%C3%BA`
    );
  });
});

describe('openWhatsApp', () => {
  const url = 'https://api.whatsapp.com/send?phone=1';
  const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

  /** Stubs the browser globals vitest (node) lacks and returns the stubbed window. */
  const stubBrowser = (userAgent: string, open: () => unknown) => {
    const win = { open: vi.fn(open), location: { href: 'https://glamping.test/reservar/' } };
    vi.stubGlobal('window', win);
    vi.stubGlobal('navigator', { userAgent });
    return win;
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens a new tab on desktop and cuts its opener', () => {
    const tab = { closed: false, opener: {} as unknown };
    const win = stubBrowser(DESKTOP_UA, () => tab);
    openWhatsApp(url);
    expect(win.open).toHaveBeenCalledWith(url, '_blank');
    expect(tab.opener).toBeNull();
    expect(win.location.href).toBe('https://glamping.test/reservar/');
  });

  it('falls back to this tab when the popup is blocked', () => {
    const win = stubBrowser(DESKTOP_UA, () => null);
    openWhatsApp(url);
    expect(win.location.href).toBe(url);
  });

  it('falls back to this tab when window.open throws', () => {
    const win = stubBrowser(DESKTOP_UA, () => {
      throw new Error('blocked');
    });
    openWhatsApp(url);
    expect(win.location.href).toBe(url);
  });

  it('navigates in place on phones without opening a popup', () => {
    const win = stubBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', () => null);
    openWhatsApp(url);
    expect(win.open).not.toHaveBeenCalled();
    expect(win.location.href).toBe(url);
  });
});
