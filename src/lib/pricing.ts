import { planCabinPrices } from '../data/cabin-prices';
import type { CabinSlug } from '../data/cabins';
import { plansData, type Plan } from '../data/plans';

export const formatCop = (amount: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);

/** Parses a Colombian peso string such as "$295.000" or "$215.000 (2 personas)" into 295000. */
export function parsePrice(value: string): number | null {
  const match = value.match(/\$\s*([\d.]+)/);
  if (!match) return null;
  const amount = Number(match[1].replace(/\./g, ''));
  return Number.isFinite(amount) ? amount : null;
}

export const hasCabinPricing = (planSlug: string) => planSlug in planCabinPrices;

export const getCabinPrice = (planSlug: string, cabin: CabinSlug): number | undefined =>
  planCabinPrices[planSlug]?.[cabin];

/** Lowest cabin price of a plan, or its own listed price for plans without cabin pricing. */
export function getStartingPrice(plan: Plan): string {
  const prices = planCabinPrices[plan.slug];
  return prices ? formatCop(Math.min(...Object.values(prices))) : plan.price;
}

export const plansForCabin = (cabin: CabinSlug) =>
  plansData.filter((plan) => getCabinPrice(plan.slug, cabin) !== undefined);

/** Cheapest plan price for a cabin, used for the "desde" label on cabin cards. */
export function getCabinStartingPrice(cabin: CabinSlug): number {
  return Math.min(...plansForCabin(cabin).map((plan) => getCabinPrice(plan.slug, cabin)!));
}
