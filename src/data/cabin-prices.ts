import type { CabinSlug } from './cabins';

/**
 * Price per night in COP, by plan slug and cabin.
 * Source: client price lists of 2026-11-23 (list A = Entre Nubes, raised for high season;
 * list B = El Cielo). Plans missing here (hostal rooms) are not tied to a cabin.
 */
export const planCabinPrices: Record<string, Record<CabinSlug, number>> = {
  'plan-noche-de-encanto': { 'entre-nubes': 265800, 'el-cielo': 240000 },
  santurban: { 'entre-nubes': 315800, 'el-cielo': 295000 },
  'plan-romantico': { 'entre-nubes': 465700, 'el-cielo': 425000 },
  'plan-laguna-encantada': { 'entre-nubes': 586800, 'el-cielo': 560000 },
  'plan-paramos': { 'entre-nubes': 295800, 'el-cielo': 245000 },
  'plan-noche-de-pareja': { 'entre-nubes': 415800, 'el-cielo': 395000 },
};
