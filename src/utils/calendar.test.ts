import { describe, expect, it } from 'vitest';
import { hasOverlap, isDateBooked } from './calendar';

// An all-day stay from the 10th to the 12th: Google's DTEND is exclusive, so the 12th is free.
const stay = [{ start: new Date(Date.UTC(2026, 11, 10)), end: new Date(Date.UTC(2026, 11, 12)) }];

describe('isDateBooked', () => {
  it('blocks every night of a stay and frees the checkout day', () => {
    expect(isDateBooked(new Date(2026, 11, 10), stay)).toBe(true);
    expect(isDateBooked(new Date(2026, 11, 11), stay)).toBe(true);
    expect(isDateBooked(new Date(2026, 11, 12), stay)).toBe(false);
    expect(isDateBooked(new Date(2026, 11, 9), stay)).toBe(false);
  });

  it('treats an empty calendar as fully open', () => {
    expect(isDateBooked(new Date(2026, 11, 10), [])).toBe(false);
  });
});

describe('hasOverlap', () => {
  it('rejects a range that crosses a stay and accepts one that starts on its checkout day', () => {
    expect(hasOverlap(new Date(2026, 11, 9), new Date(2026, 11, 11), stay)).toBe(true);
    expect(hasOverlap(new Date(2026, 11, 12), new Date(2026, 11, 14), stay)).toBe(false);
  });
});
