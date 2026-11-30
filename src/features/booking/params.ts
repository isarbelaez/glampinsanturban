import { getCabin } from '@/data/cabins';
import { plansData } from '@/data/plans';
import { parseDateParam } from './dates';

export interface BookingParams {
  cabana?: string;
  plan?: string;
  personas?: number;
  dateRange?: { from: Date; to: Date };
}

/** Reads the prefill params sent by the home bar and plan/cabin links. Invalid values are dropped. */
export function parseBookingParams(search: string): BookingParams {
  const params = new URLSearchParams(search);
  const result: BookingParams = {};

  const cabana = params.get('cabana');
  if (cabana && getCabin(cabana)) result.cabana = cabana;

  const plan = params.get('plan');
  if (plan && plansData.some((p) => p.slug === plan)) result.plan = plan;

  // The home bar sends one stay choice: a cabin, or a hostal room (which is its own plan).
  const stay = params.get('alojamiento');
  if (stay && getCabin(stay)) result.cabana = stay;
  else if (stay && plansData.some((p) => p.slug === stay && p.category === 'hostal'))
    result.plan = stay;

  const personas = params.get('personas');
  if (personas && /^\d+$/.test(personas)) {
    const n = Number(personas);
    if (n >= 1 && n <= 10) result.personas = n;
  }

  const from = parseDateParam(params.get('llegada'));
  const to = parseDateParam(params.get('salida'));
  if (from && to && to > from) result.dateRange = { from, to };

  return result;
}
