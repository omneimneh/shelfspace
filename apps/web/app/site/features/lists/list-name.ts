export type ListName = 'WATCHLIST' | 'WATCHED';

/** The list that holds each movie, by slug. Guests have no lists at all. */
export type ListedMovies = Partial<Record<string, ListName>> | null;

export const listNames: Record<ListName, string> = {
  WATCHLIST: 'Watchlist',
  WATCHED: 'Watched',
};

/** Anything unknown means no list. */
export function toListName(value: unknown): ListName | null {
  return value === 'WATCHLIST' || value === 'WATCHED' ? value : null;
}
