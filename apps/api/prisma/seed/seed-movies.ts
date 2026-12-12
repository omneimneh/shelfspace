import { readFile } from 'node:fs/promises';
import type { Database } from '../../src/database/database.ts';
import {
  createMovie,
  type MovieInput,
} from '../../src/features/movies/create-movie.ts';

type SeedMovie = Omit<MovieInput, 'offers'> & { services: string[] };

/** Adds missing movies. It never changes or removes a movie that exists. */
export async function seedMovies(database: Database) {
  const file = new URL('./movies.json', import.meta.url);
  const movies: SeedMovie[] = JSON.parse(await readFile(file, 'utf8'));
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
