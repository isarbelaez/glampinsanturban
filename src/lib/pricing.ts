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

/** Per-party room rate (hostal): smallest party as the price, the largest party as a secondary line. */
export function getRoomRate(
  plan: Pick<Plan, 'pricingTable'>
): { price: string; party: string; note?: string } | undefined {
  const tiers = (plan.pricingTable ?? [])
    .map((tier) => ({ guests: tier.guests, amount: parsePrice(tier.price) }))
    .filter((tier): tier is { guests: string; amount: number } => tier.amount !== null);
  if (tiers.length === 0) return undefined;
  const first = tiers[0];
  const last = tiers[tiers.length - 1];
  const note = tiers.length > 1 ? `Hasta ${last.guests}: ${formatCop(last.amount)}` : undefined;
  return { price: formatCop(first.amount), party: first.guests, note };
}

/** Most guests a per-party room takes (its largest pricing tier), or undefined for plans without tiers. */
export function getMaxGuests(plan: Pick<Plan, 'pricingTable'> | undefined): number | undefined {
  const sizes = (plan?.pricingTable ?? [])
    .map((tier) => parseInt(tier.guests, 10))
    .filter(Number.isFinite);
  return sizes.length ? Math.max(...sizes) : undefined;
}
