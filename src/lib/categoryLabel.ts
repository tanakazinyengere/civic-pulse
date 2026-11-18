/**
 * Category labels come from the translation packs, but reports can carry a
 * category the packs do not know yet (a newer client, an import, or a typo).
 * Falling back to the raw key leaks "category.roads" into the UI, so turn an
 * unknown slug into readable text instead.
 */
export const categoryLabel = (
  t: (key: string) => string,
  category: string | null | undefined
): string => {
  const value = (category || 'other').trim() || 'other';
  const label = t(`category.${value}`);
  if (!label.startsWith('category.')) return label;
  return value.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
};
