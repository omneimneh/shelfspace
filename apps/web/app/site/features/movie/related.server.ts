import { getDetails } from '../catalog/catalog.server.ts';
import { decadeOf, type MovieGroup } from '../catalog/groups.ts';
import type { Movie } from '../catalog/movie.ts';

/** Reasons to watch another movie next, the closest ones first. */
export function relatedMovies(movie: Movie, movies: Movie[]): MovieGroup[] {
  const others = movies.filter(({ slug }) => slug !== movie.slug);
  const castOf = ({ slug }: Movie) =>
    getDetails(slug).cast.map(({ name }) => name);

  const reasons: [name: string, fits: (other: Movie) => boolean][] = [
    [
      `Directed by ${movie.director}`,
      (other) => other.director === movie.director,
    ],
    ...castOf(movie).map((actor): (typeof reasons)[number] => [
      `With ${actor}`,
      (other) => castOf(other).includes(actor),
    ]),
    [
      `More ${movie.genre.toLowerCase()} movies`,
      (other) => other.genre === movie.genre,
    ],
    [
      `From the ${decadeOf(movie.year)}`,
      (other) => decadeOf(other.year) === decadeOf(movie.year),
    ],
  ];
  return reasons
    .map(([name, fits]) => ({ name, movies: others.filter(fits) }))
    .filter((group) => group.movies.length > 0);
}
