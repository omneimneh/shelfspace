/** Filters that stay behind a button, because most people need only the first. */

/** In minutes. */
export const lengths = [
  { slug: 'short', name: 'Under 90 minutes', least: null, most: 89 },
  { slug: 'medium', name: '90 to 120 minutes', least: 90, most: 120 },
  { slug: 'long', name: 'Over 2 hours', least: 121, most: null },
] as const;

export const accesses = [
  { slug: 'subscription', name: 'With a subscription', value: 'SUBSCRIPTION' },
  { slug: 'rent-or-buy', name: 'Rent or buy', value: 'RENT_OR_BUY' },
] as const;
