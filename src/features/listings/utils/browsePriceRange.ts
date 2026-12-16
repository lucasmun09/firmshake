/**
 * Draft price-range helpers for the browse filter sidebar.
 * Pure so HomePage / BrowseFilterForm and unit tests share the same rules.
 */

export function parseBrowsePriceDraft(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

/**
 * Returns an error message when the draft min/max range is invalid, else null.
 */
export function validateBrowsePriceRange(minDraft: string, maxDraft: string): string | null {
  const min = parseBrowsePriceDraft(minDraft);
  const max = parseBrowsePriceDraft(maxDraft);

  if (minDraft.trim() && min == null) {
    return 'Enter a valid minimum price.';
  }
  if (maxDraft.trim() && max == null) {
    return 'Enter a valid maximum price.';
  }
  if (min != null && max != null && min > max) {
    return 'Minimum can’t be greater than maximum.';
  }
  return null;
}
