import { differenceInCalendarDays } from 'date-fns';
import type { Plan } from '@/data/plans';

/** Parses a Colombian peso string such as "$295.000" or "$215.000 (2 personas)" into 295000. */
export function parsePrice(value: string): number | null {
  const match = value.match(/\$\s*([\d.]+)/);
  if (!match) return null;
  const amount = Number(match[1].replace(/\./g, ''));
  return Number.isFinite(amount) ? amount : null;
}

export interface BookingEstimate {
  nights: number;
  perNight: number;
  total: number;
  deposit: number;
}

/**
 * Estimates the stay cost. Plans with a pricing table use the smallest tier that fits the
 * party size; otherwise the plan price is treated as a per-night rate.
 */
export function estimateBooking(
  plan: Plan | undefined,
  guests: number,
  range: { from?: Date; to?: Date } | undefined
): BookingEstimate | null {
  if (!plan || !range?.from || !range.to) return null;
  const nights = differenceInCalendarDays(range.to, range.from);
  if (nights < 1) return null;

  let perNight = parsePrice(plan.price);
  if (plan.pricingTable?.length) {
    const tiers = plan.pricingTable
      .map((row) => ({ guests: parseInt(row.guests, 10), price: parsePrice(row.price) }))
      .filter((row): row is { guests: number; price: number } => !!row.price && !!row.guests)
      .sort((a, b) => a.guests - b.guests);
    const tier = tiers.find((row) => row.guests >= guests) ?? tiers[tiers.length - 1];
    if (tier) perNight = tier.price;
  }
  if (!perNight) return null;

  const total = perNight * nights;
  return { nights, perNight, total, deposit: Math.round(total / 2) };
}

export const formatCop = (amount: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
