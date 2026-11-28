import { describe, expect, it } from 'vitest';
import { bookingSchema } from './schema';

const valid = {
  nombre: 'Laura',
  apellido: 'Gómez',
  personas: 2,
  dateRange: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) },
};

describe('bookingSchema cabin rule', () => {
  it('requires a cabin for plans priced per cabin', () => {
    const result = bookingSchema.safeParse({ ...valid, plan: 'santurban', cabana: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['cabana']);
  });

  it('accepts a cabin-priced plan once a cabin is chosen', () => {
    const result = bookingSchema.safeParse({ ...valid, plan: 'santurban', cabana: 'el-cielo' });
    expect(result.success).toBe(true);
  });

  it('does not ask for a cabin on hostal rooms', () => {
    const result = bookingSchema.safeParse({ ...valid, plan: 'Habitación-Frailejon' });
    expect(result.success).toBe(true);
  });
});
