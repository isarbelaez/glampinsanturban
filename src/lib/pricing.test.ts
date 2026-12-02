import { describe, expect, it } from 'vitest';
import { plansData } from '../data/plans';
import {
  formatCop,
  getCabinPrice,
  getCabinStartingPrice,
  getRoomRate,
  getStartingPrice,
  hasCabinPricing,
  parsePrice,
  plansForCabin,
} from './pricing';

const bySlug = (slug: string) => plansData.find((p) => p.slug === slug)!;

describe('parsePrice', () => {
  it('reads Colombian peso strings', () => {
    expect(parsePrice('$295.000')).toBe(295000);
    expect(parsePrice('$215.000 (2 personas)')).toBe(215000);
  });

  it('returns null when there is no amount', () => {
    expect(parsePrice('consultar')).toBeNull();
  });
});

describe('getCabinPrice (client price lists of 2026-11-23)', () => {
  it.each([
    ['plan-noche-de-encanto', 265800, 240000],
    ['santurban', 315800, 295000],
    ['plan-romantico', 465700, 425000],
    ['plan-laguna-encantada', 586800, 560000],
    ['plan-paramos', 295800, 245000],
    ['plan-noche-de-pareja', 415800, 395000],
  ])('%s costs %i in Entre Nubes and %i in El Cielo', (slug, entreNubes, elCielo) => {
    expect(getCabinPrice(slug, 'entre-nubes')).toBe(entreNubes);
    expect(getCabinPrice(slug, 'el-cielo')).toBe(elCielo);
  });

  it('has no cabin price for hostal rooms', () => {
    expect(getCabinPrice('Habitación-Frailejon', 'el-cielo')).toBeUndefined();
    expect(hasCabinPricing('Habitación-Frailejon')).toBe(false);
  });
});

describe('plans per cabin', () => {
  it('lists the six glamping plans for every cabin', () => {
    expect(plansForCabin('entre-nubes')).toHaveLength(6);
    expect(plansForCabin('el-cielo')).toHaveLength(6);
  });

  it('never lists hostal rooms under a cabin', () => {
    const slugs = plansForCabin('el-cielo').map((p) => p.slug);
    expect(slugs).not.toContain('Habitación-Frailejon');
  });

  it('derives the cheapest plan of each cabin', () => {
    expect(getCabinStartingPrice('el-cielo')).toBe(240000);
    expect(getCabinStartingPrice('entre-nubes')).toBe(265800);
  });
});

describe('getStartingPrice', () => {
  it('uses the lowest cabin price for cabin-priced plans', () => {
    expect(getStartingPrice(bySlug('plan-paramos'))).toBe(formatCop(245000));
  });

  it('keeps the listed price for plans without cabin pricing', () => {
    const room = bySlug('Habitación-Frailejon');
    expect(getStartingPrice(room)).toBe(room.price);
  });
});

describe('getRoomRate', () => {
  it('shows the smallest party price and the largest party as a secondary line', () => {
    const rate = getRoomRate(bySlug('Habitación-Frailejon'))!;
    expect(rate.price).toBe(formatCop(215000));
    expect(rate.party).toBe('2 personas');
    expect(rate.note).toBe(`Hasta 6 personas: ${formatCop(315000)}`);
  });

  it('is undefined for plans priced per cabin', () => {
    expect(getRoomRate(bySlug('santurban'))).toBeUndefined();
  });
});
