import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { type Movie, movieFields } from './movie.ts';

/** The most movies that the API sends at once. */
const LARGEST_PAGE = 100;

const AllMoviesQuery = graphql(
  `
    query AllMovies($limit: Int!, $offset: Int!) {
      movies(sort: OLDEST, limit: $limit, offset: $offset) {
        totalCount
        movies {
          ...MovieFields
        }
      }
    }
  `,
  [movieFields],
);

/** Every movie, oldest first. The home page sorts them onto its shelves. */
export async function listAllMovies(): Promise<Movie[]> {
  const load = async (offset: number) =>
    (await request(AllMoviesQuery, { limit: LARGEST_PAGE, offset })).movies;
  const first = await load(0);
  const offsets = [];
  for (let next = LARGEST_PAGE; next < first.totalCount; next += LARGEST_PAGE)
    offsets.push(next);
  const rest = await Promise.all(offsets.map(load));
  return [first, ...rest].flatMap(({ movies }) => movies);
}

const MovieFiltersQuery = graphql(`
  query MovieFilters {
    movieFilters {
      genres {
        slug
        name
        movieCount
      }
      decades {
        slug
        name
        movieCount
      }
      services {
        slug
        name
        movieCount
      }
      sorts
    }
  }
`);

export async function getMovieFilters() {
  return (await request(MovieFiltersQuery, {})).movieFilters;
}

export type MovieFilters = Awaited<ReturnType<typeof getMovieFilters>>;
