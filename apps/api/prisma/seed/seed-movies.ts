import { readFile } from 'node:fs/promises';
import type { Database } from '../../src/database/database.ts';
import {
  createMovie,
  type MovieInput,
} from '../../src/features/movies/create-movie.ts';

type SeedMovie = Omit<MovieInput, 'offers'> & { services: string[] };

/** Chosen by hand, with trailers and film frames. Tests use only these. */
export const FEATURED_MOVIES = 'movies.json';
/** Collected with the importer. Their synopses are our own. */
export const MORE_MOVIES = 'more-movies.json';

export async function readSeed(name: string): Promise<SeedMovie[]> {
  const file = new URL(name, import.meta.url);
  return JSON.parse(await readFile(file, 'utf8'));
}

/** Adds missing movies. It never changes or removes a movie that exists. */
export async function seedMovies(database: Database, movies: SeedMovie[]) {
  const existing = await database.catalogItem.findMany({
    where: { kind: 'MOVIE' },
    select: { slug: true },
  });
  const known = new Set(existing.map(({ slug }) => slug));
  const missing = movies.filter(({ slug }) => !known.has(slug));
  for (const { services, ...movie } of missing)
    await createMovie(database, { ...movie, offers: inventOffers(services) });
  return missing.length;
}

/** Invented for the preview, until real availability is imported. */
function inventOffers([first, second]: string[]): MovieInput['offers'] {
  if (!first || !second) return [];
  return [
    { service: first, countryCode: 'US', access: 'SUBSCRIPTION' },
    { service: second, countryCode: 'US', access: 'RENT_OR_BUY' },
    { service: second, countryCode: 'FR', access: 'SUBSCRIPTION' },
    { service: first, countryCode: 'LB', access: 'RENT_OR_BUY' },
  ];
}
