import { describe, expect, it } from 'vitest';
import { capTypedGuests, clampGuests, guestsLabel } from './guests';

describe('guests', () => {
  it('labels singular and plural', () => {
    expect(guestsLabel(1)).toBe('1 persona');
    expect(guestsLabel(4)).toBe('4 personas');
  });

  it('clamps to the minimum and the room maximum', () => {
    expect(clampGuests(0)).toBe(1);
    expect(clampGuests(12)).toBe(10);
    expect(clampGuests(5, 3)).toBe(3);
    expect(clampGuests(2, 3)).toBe(2);
  });

  it('caps typing at the maximum but keeps a cleared field empty', () => {
    expect(capTypedGuests(15, 4)).toBe(4);
    expect(capTypedGuests(3, 4)).toBe(3);
    expect(capTypedGuests(null, 4)).toBe(0);
  });
});
