export const MIN_GUESTS = 1;
export const MAX_GUESTS = 10;

export const guestsLabel = (n: number) => `${n} ${n === 1 ? 'persona' : 'personas'}`;

/** Final value (on blur or a step): within [MIN_GUESTS, max]. */
export const clampGuests = (n: number, max = MAX_GUESTS) => Math.min(max, Math.max(MIN_GUESTS, n));

/**
 * While typing: past the limit snaps to it right away, but an empty field stays 0 (shown empty)
 * so it can be cleared and retyped; the minimum is applied on blur.
 */
export const capTypedGuests = (n: number | null, max = MAX_GUESTS) =>
  n === null || Number.isNaN(n) ? 0 : Math.min(max, n);
