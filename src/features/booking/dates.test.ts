import { describe, expect, it } from 'vitest';
import { formatTypedDate, parseDateParam, parseTypedDate } from './dates';

const ymd = (date?: Date) => date && formatTypedDate(date);

describe('parseTypedDate', () => {
  it('reads dd/mm/aaaa as a local date', () => {
    expect(ymd(parseTypedDate('12/12/2026'))).toBe('12/12/2026');
    expect(ymd(parseTypedDate(' 1/3/2027 '))).toBe('01/03/2027');
  });

  it('rejects partial, malformed and impossible dates without throwing', () => {
    for (const bad of ['', '12/12', '12-12-2026', '30/02/2026', '32/01/2026', 'abc', undefined]) {
      expect(parseTypedDate(bad)).toBeUndefined();
    }
  });

  it('parseDateParam accepts both formats', () => {
    expect(ymd(parseDateParam('2026-12-12'))).toBe('12/12/2026');
    expect(ymd(parseDateParam('12/12/2026'))).toBe('12/12/2026');
    expect(parseDateParam('2026-02-30')).toBeUndefined();
  });
});
