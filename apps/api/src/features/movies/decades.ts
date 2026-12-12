export function decadeOf(year: number) {
  return `${Math.floor(year / 10) * 10}s`;
}

/** Returns nothing for text that is not a decade, such as `1950s`. */
export function yearsOfDecade(decade: string) {
  if (!/^\d{3}0s$/.test(decade)) return null;
  const first = Number.parseInt(decade, 10);
  return { gte: first, lte: first + 9 };
}
