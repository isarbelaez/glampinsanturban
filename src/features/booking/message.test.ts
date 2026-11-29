import { describe, expect, it } from 'vitest';
import { plansData } from '@/data/plans';
import { getCabin } from '@/data/cabins';
import { WHATSAPP_PHONE, whatsappUrl } from '@/lib/site';
import { buildBookingMessage } from './message';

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
