import { describe, expect, it } from 'vitest';
import { authErrorMessage } from '@/lib/auth-errors';
import { priceRangesFor } from '@/lib/constants';
import { formatPrice } from '@/lib/utils';
import { cityWithPreposition } from '@/lib/seo-core';

describe('UI refresh helpers', () => {
  it('writes every currency the French way', () => {
    expect(formatPrice(125000, 'USD')).toMatch(/^125\s000 USD$/);
    expect(formatPrice(125000, 'HTG')).toMatch(/^125\s000 HTG$/);
  });

  it('labels each budget range with its own currency', () => {
    for (const type of ['sale', 'rent', '']) {
      for (const range of priceRangesFor(type)) expect(range.label).toContain(range.currency);
    }
  });

  it('translates Supabase login errors to French', () => {
    expect(authErrorMessage(new Error('Invalid login credentials'), 'x')).toMatch(/incorrect/i);
    expect(authErrorMessage(new Error('Email not confirmed'), 'x')).toMatch(/confirm/i);
  });

  it('contracts the article of a city name', () => {
    expect(cityWithPreposition('Les Gonaïves')).toBe('aux Gonaïves');
    expect(cityWithPreposition('Saint-Marc')).toBe('à Saint-Marc');
  });
});
