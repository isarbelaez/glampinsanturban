import { describe, expect, it } from 'vitest';
import { plansData } from '../../data/plans';
import { estimateBooking } from './estimate';

const plan = (slug: string) => plansData.find((p) => p.slug === slug)!;
const stay = (nights: number) => ({
  from: new Date(2026, 11, 10),
  to: new Date(2026, 11, 10 + nights),
});

describe('estimateBooking', () => {
  it('uses the selected cabin price per night', () => {
    const estimate = estimateBooking(plan('santurban'), 2, stay(2), 'entre-nubes');
    expect(estimate).toEqual({ nights: 2, perNight: 315800, total: 631600, deposit: 315800 });
  });

  it('prices the same plan lower in El Cielo', () => {
    const estimate = estimateBooking(plan('santurban'), 2, stay(1), 'el-cielo');
    expect(estimate?.perNight).toBe(295000);
  });

  it('falls back to the plan price when no cabin is chosen', () => {
    const estimate = estimateBooking(plan('plan-paramos'), 2, stay(1));
    expect(estimate?.perNight).toBe(245000);
  });

  it('uses the pricing table tier that fits the party for hostal rooms', () => {
    const estimate = estimateBooking(plan('Habitación-Frailejon'), 4, stay(1));
    expect(estimate?.perNight).toBe(285000);
  });

  it('returns null without a plan, dates, or at least one night', () => {
    expect(estimateBooking(undefined, 2, stay(1))).toBeNull();
    expect(estimateBooking(plan('santurban'), 2, undefined)).toBeNull();
    expect(estimateBooking(plan('santurban'), 2, stay(0))).toBeNull();
  });
});
