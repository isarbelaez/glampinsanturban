import { describe, expect, it } from 'vitest';
import { parseBookingParams } from './params';

describe('parseBookingParams', () => {
  it('returns an empty object when there are no params', () => {
    expect(parseBookingParams('')).toEqual({});
  });

  it('reads a known cabin and plan, with or without the leading ?', () => {
    expect(parseBookingParams('?cabana=el-cielo&plan=santurban')).toEqual({
      cabana: 'el-cielo',
      plan: 'santurban',
    });
    expect(parseBookingParams('cabana=entre-nubes')).toEqual({ cabana: 'entre-nubes' });
  });

  it('ignores unknown cabin and plan slugs', () => {
    expect(parseBookingParams('?cabana=otra&plan=nada')).toEqual({});
  });

  it('builds a local date range from llegada and salida', () => {
    const result = parseBookingParams('?llegada=2026-12-10&salida=2026-12-12');
    expect(result.dateRange).toEqual({ from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) });
  });

  it('reads the dd/mm/aaaa dates typed in the home bar', () => {
    const result = parseBookingParams('?llegada=10%2F12%2F2026&salida=12%2F12%2F2026');
    expect(result.dateRange).toEqual({ from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) });
  });

  it('ignores the range when a date is malformed or impossible', () => {
    expect(parseBookingParams('?llegada=10-12-2026&salida=2026-12-12').dateRange).toBeUndefined();
    expect(parseBookingParams('?llegada=2026-02-30&salida=2026-03-02').dateRange).toBeUndefined();
  });

  it('ignores the range when salida is not after llegada', () => {
    expect(parseBookingParams('?llegada=2026-12-12&salida=2026-12-12').dateRange).toBeUndefined();
    expect(parseBookingParams('?llegada=2026-12-12&salida=2026-12-10').dateRange).toBeUndefined();
  });

  it('keeps only llegada when salida is missing', () => {
    expect(parseBookingParams('?llegada=2026-12-10').dateRange).toBeUndefined();
  });

  it('accepts personas as an integer from 1 to 10', () => {
    expect(parseBookingParams('?personas=1').personas).toBe(1);
    expect(parseBookingParams('?personas=10').personas).toBe(10);
  });

  it('ignores invalid personas', () => {
    for (const v of ['0', '11', '2.5', 'abc', '', '-1']) {
      expect(parseBookingParams(`?personas=${v}`).personas).toBeUndefined();
    }
  });

  it('keeps valid values when others are invalid', () => {
    expect(parseBookingParams('?cabana=el-cielo&personas=99&plan=x')).toEqual({
      cabana: 'el-cielo',
    });
  });
});

describe('parseBookingParams home bar stay', () => {
  it('reads a cabin chosen in the home bar', () => {
    expect(parseBookingParams('?alojamiento=el-cielo')).toEqual({ cabana: 'el-cielo' });
  });

  it('reads a hostal room chosen in the home bar as its plan', () => {
    expect(parseBookingParams('?alojamiento=Habitación-Frailejon')).toEqual({
      plan: 'Habitación-Frailejon',
    });
  });

  it('ignores "Cualquiera" and unknown values', () => {
    expect(parseBookingParams('?alojamiento=')).toEqual({});
    expect(parseBookingParams('?alojamiento=santurban')).toEqual({});
  });
});
