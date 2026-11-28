import { describe, expect, it } from 'vitest';
import { plansData } from './plans';

const plan = (slug: string) => plansData.find((p) => p.slug === slug)!;
const mentionsDinner = (text: string) => /\bcena\b/i.test(text);

describe('client plan contents (chat of 2026-11-23)', () => {
  it('does not offer dinner in the lagoon plan', () => {
    const laguna = plan('plan-laguna-encantada');
    expect(laguna.features).not.toContain('cena');
    expect(laguna.includes.some(mentionsDinner)).toBe(false);
    expect(mentionsDinner(laguna.details)).toBe(false);
  });

  it('keeps dinner in the couple night plan', () => {
    const pareja = plan('plan-noche-de-pareja');
    expect(pareja.features).toContain('cena');
  });

  it('sells the paramo day pass as lunch only, Monday to Thursday, per couple', () => {
    const paramo = plan('plan-paramos');
    expect(paramo.features).not.toContain('desayuno');
    expect(paramo.features).toContain('almuerzo');
    expect(paramo.includes.some((item) => /desayuno/i.test(item))).toBe(false);
    expect(paramo.details).not.toMatch(/desayuno/i);
    expect(paramo.details).toMatch(/lunes a jueves/i);
    expect(paramo.details).toMatch(/8 am a 6 ?pm/i);
    expect(paramo.details).toMatch(/pareja/i);
  });

  it('uses unique slugs', () => {
    const slugs = plansData.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
