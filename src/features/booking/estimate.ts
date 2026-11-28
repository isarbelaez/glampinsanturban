import { differenceInCalendarDays } from 'date-fns';
import type { Plan } from '@/data/plans';
import type { CabinSlug } from '@/data/cabins';
import { getCabinPrice, parsePrice } from '@/lib/pricing';

export interface BookingEstimate {
  nights: number;
  perNight: number;
  total: number;
  deposit: number;
}

/**
 * Estimates the stay cost. Plans with a pricing table use the smallest tier that fits the
 * party size; otherwise the cabin price (or the plan price) is treated as a per-night rate.
 */
export function estimateBooking(
  plan: Plan | undefined,
  guests: number,
  range: { from?: Date; to?: Date } | undefined,
  cabin?: CabinSlug
): BookingEstimate | null {
  if (!plan || !range?.from || !range.to) return null;
  const nights = differenceInCalendarDays(range.to, range.from);
  if (nights < 1) return null;

  let perNight = (cabin && getCabinPrice(plan.slug, cabin)) || parsePrice(plan.price);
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
