import { format } from 'date-fns';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TYPED_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

/** A local date, or undefined for impossible days such as 30 February. */
function localDate(year: number, month: number, day: number): Date | undefined {
  const date = new Date(year, month - 1, day);
  const valid =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return valid ? date : undefined;
}

/** Parses yyyy-mm-dd (what native date inputs send). */
export function parseIsoDate(value: string | null | undefined): Date | undefined {
  const match = value?.trim().match(ISO_DATE);
  return match ? localDate(Number(match[1]), Number(match[2]), Number(match[3])) : undefined;
}

/** Parses dd/mm/aaaa, the format visitors type in the home bar. */
export function parseTypedDate(value: string | null | undefined): Date | undefined {
  const match = value?.trim().match(TYPED_DATE);
  return match ? localDate(Number(match[3]), Number(match[2]), Number(match[1])) : undefined;
}

/** Either format: the home bar sends dd/mm/aaaa, older links send yyyy-mm-dd. */
export const parseDateParam = (value: string | null | undefined) =>
  parseIsoDate(value) ?? parseTypedDate(value);

export const formatTypedDate = (date: Date) => format(date, 'dd/MM/yyyy');
