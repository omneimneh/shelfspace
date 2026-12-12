import { getMovieFilters, type MovieFilters } from './catalog.server.ts';

/** One movie alone looks like a mistake behind a link. */
const FEWEST_MOVIES = 2;

/** The genres and decades that deserve a link. */
export async function getPopularFilters() {
  const { genres, decades } = await getMovieFilters();
  const names = (choices: MovieFilters['genres']) =>
    choices
      .filter(({ movieCount }) => movieCount >= FEWEST_MOVIES)
      .map(({ name }) => name);
  return { genres: names(genres), decades: names(decades) };
}
