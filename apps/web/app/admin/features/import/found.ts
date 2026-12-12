import type { ResultOf } from '@shelfspace/api-client/graphql';
import type { MovieValues } from '../movies/movie-values.server.ts';
import type { matchFields } from './import-queries.ts';

export type Match = ResultOf<typeof matchFields>;

/** A movie that waits for a decision, from any source. */
export type Found = {
  /** A Wikidata id, or the number of a row. */
  key: string;
  title: string;
  year: number;
  directors: string[];
  countries: string[];
  minutes: number | null;
  imdbId: string | null;
  poster: { src: string; width: number; height: number } | null;
  match: Match | null;
  /** The whole movie, when it comes from a file. */
  values?: MovieValues;
};

export type Decision = 'add' | 'complete' | 'skip';

/** New movies come in unless someone says no. Others wait, or stay out. */
export const decideFor = ({ match }: Found): Decision | undefined => {
  if (match?.kind === 'SAME') return 'skip';
  if (match?.kind === 'POSSIBLE') return undefined;
  return 'add';
};

export function describeFound({ year, match, poster, values }: Found) {
  if (match?.kind === 'SAME') return `${year}. Already in your catalog.`;
  if (match?.kind === 'POSSIBLE') return `${year}. Possible duplicate.`;
  if (match) return `${year}. You have a version from ${match.movie.year}.`;
  if (values) return `${year}. New.`;
  return `${year}. New, ${poster ? 'free poster found' : 'no free poster'}.`;
}

/** Puts the facts side by side. A missing fact is not a difference. */
export function compareFacts(found: Found, { movie }: Match) {
  const length = (minutes: number | null) =>
    minutes ? `${minutes} minutes` : '';
  const facts: [name: string, ours: string, theirs: string][] = [
    ['Title', movie.title, found.title],
    ['Year', String(movie.year), String(found.year)],
    ['Directors', movie.directors.join(', '), found.directors.join(', ')],
    ['Length', length(movie.minutes), length(found.minutes)],
    ['Countries', movie.countries.join(', '), found.countries.join(', ')],
    ['IMDb', movie.imdbId ?? '', found.imdbId ?? ''],
  ];
  return facts.map(([name, ours, theirs]) => ({
    name,
    ours,
    theirs,
    isDifferent: Boolean(ours && theirs && ours !== theirs),
  }));
}
