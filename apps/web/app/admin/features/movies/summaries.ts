import type { EditedMovie } from './movie-form.server.ts';
import { licenseOptions } from './licenses.ts';

/** Says what a closed section of the form holds. */
const summarize = (parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(', ') || 'Empty';

type Filled<Key extends keyof EditedMovie> = Pick<EditedMovie, Key> | undefined;

export const describePeople = (movie: Filled<'directors' | 'cast'>) =>
  summarize([
    ...(movie?.directors ?? []),
    Boolean(movie?.cast.length) && `${movie?.cast.length} in the cast`,
  ]);

export const describeDetails = (
  movie: Filled<'minutes' | 'countries' | 'imdbId' | 'trailerId'>,
) =>
  summarize([
    Boolean(movie?.minutes) && `${movie?.minutes} min`,
    ...(movie?.countries ?? []),
    movie?.imdbId && 'IMDb',
    movie?.trailerId && 'trailer',
  ]);

export const describeLicense = (poster: EditedMovie['poster'] | undefined) =>
  summarize([
    licenseOptions.find(({ value }) => value === poster?.license)?.text,
  ]);
