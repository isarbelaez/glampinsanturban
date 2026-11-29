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

describe('bookingSchema hostal capacity', () => {
  it('rejects more guests than the hostal room takes', () => {
    const result = bookingSchema.safeParse({
      ...valid,
      plan: 'Habitación-vibra-Santurban',
      personas: 5,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['personas']);
    expect(result.error?.issues[0]?.message).toBe('Esta habitación recibe máximo 4 personas');
  });

  it('accepts a party up to the room maximum', () => {
    const result = bookingSchema.safeParse({ ...valid, plan: 'Habitación-Frailejon', personas: 6 });
    expect(result.success).toBe(true);
  });

  it('keeps the general limit of 10 guests for glamping plans', () => {
    const result = bookingSchema.safeParse({
      ...valid,
      plan: 'santurban',
      cabana: 'el-cielo',
      personas: 8,
    });
    expect(result.success).toBe(true);
  });
});

describe('bookingSchema dates', () => {
  const stay = { ...valid, plan: 'Habitación-Frailejon' };
  const issue = (dateRange: unknown) => {
    const result = bookingSchema.safeParse({ ...stay, dateRange });
    return result.error?.issues.map((i) => ({ path: i.path, message: i.message }));
  };

  it('asks for the arrival date on the dateRange field when nothing is picked', () => {
    expect(issue(undefined)).toEqual([
      { path: ['dateRange'], message: 'Selecciona la fecha de llegada' },
    ]);
  });

  it('asks for the departure date once arrival is picked', () => {
    expect(issue({ from: new Date(2026, 11, 10) })).toEqual([
      { path: ['dateRange'], message: 'Selecciona la fecha de salida' },
    ]);
  });

  it('rejects a departure that is not after arrival', () => {
    expect(issue({ from: new Date(2026, 11, 12), to: new Date(2026, 11, 10) })).toEqual([
      { path: ['dateRange'], message: 'La salida debe ser posterior a la llegada' },
    ]);
  });

  it('outputs the picked range as required dates', () => {
    const result = bookingSchema.parse(stay);
    expect(result.dateRange).toEqual(valid.dateRange);
  });
});
