import { describe, expect, it } from 'vitest';

import {
  parseBrowsePriceDraft,
  validateBrowsePriceRange,
} from '@/features/listings/utils/browsePriceRange';

describe('parseBrowsePriceDraft', () => {
  it('returns null for blank or non-numeric drafts', () => {
    expect(parseBrowsePriceDraft('')).toBeNull();
    expect(parseBrowsePriceDraft('   ')).toBeNull();
    expect(parseBrowsePriceDraft('abc')).toBeNull();
  });

  it('parses non-negative prices', () => {
    expect(parseBrowsePriceDraft('0')).toBe(0);
    expect(parseBrowsePriceDraft('12.5')).toBe(12.5);
  });

  it('rejects negative prices', () => {
    expect(parseBrowsePriceDraft('-1')).toBeNull();
  });
});

describe('validateBrowsePriceRange', () => {
  it('allows empty or ordered ranges', () => {
    expect(validateBrowsePriceRange('', '')).toBeNull();
    expect(validateBrowsePriceRange('10', '')).toBeNull();
    expect(validateBrowsePriceRange('', '40')).toBeNull();
    expect(validateBrowsePriceRange('10', '40')).toBeNull();
    expect(validateBrowsePriceRange('10', '10')).toBeNull();
  });

  it('rejects inverted ranges', () => {
    expect(validateBrowsePriceRange('50', '20')).toBe(
      'Minimum can’t be greater than maximum.',
    );
  });

  it('rejects invalid drafts', () => {
    expect(validateBrowsePriceRange('nope', '')).toBe('Enter a valid minimum price.');
    expect(validateBrowsePriceRange('', 'nope')).toBe('Enter a valid maximum price.');
    expect(validateBrowsePriceRange('-3', '10')).toBe('Enter a valid minimum price.');
  });
});
