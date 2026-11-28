import { getCabin } from '@/data/cabins';
import { plansData } from '@/data/plans';

export interface BookingParams {
  cabana?: string;
  plan?: string;
  personas?: number;
  dateRange?: { from: Date; to: Date };
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses yyyy-mm-dd into a local date, rejecting impossible days such as 2026-02-30. */
function parseIsoDate(value: string | null): Date | undefined {
  const match = value?.match(ISO_DATE);
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = new Date(year, month, day);
  const valid =
    date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
  return valid ? date : undefined;
}

/** Reads the prefill params sent by the home bar and plan/cabin links. Invalid values are dropped. */
export function parseBookingParams(search: string): BookingParams {
  const params = new URLSearchParams(search);
  const result: BookingParams = {};

  const cabana = params.get('cabana');
  if (cabana && getCabin(cabana)) result.cabana = cabana;

  const plan = params.get('plan');
  if (plan && plansData.some((p) => p.slug === plan)) result.plan = plan;

  const personas = params.get('personas');
  if (personas && /^\d+$/.test(personas)) {
    const n = Number(personas);
    if (n >= 1 && n <= 10) result.personas = n;
  }

  const from = parseIsoDate(params.get('llegada'));
  const to = parseIsoDate(params.get('salida'));
  if (from && to && to > from) result.dateRange = { from, to };

  return result;
}
