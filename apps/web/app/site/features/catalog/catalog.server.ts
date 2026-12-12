import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { type Movie, movieFields } from './movie.ts';
import { remember } from './remember.ts';

/** A change in admin reaches the shelves after about this long. */
export const CATALOG_FRESH_FOR = 60_000;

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
export const listAllMovies = remember(loadAllMovies, CATALOG_FRESH_FOR);

async function loadAllMovies(): Promise<Movie[]> {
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
      countries {
        slug
        name
        movieCount
      }
      sorts
    }
  }
`);

export const getMovieFilters = remember(
  async () => (await request(MovieFiltersQuery, {})).movieFilters,
  CATALOG_FRESH_FOR,
);

export type MovieFilters = Awaited<ReturnType<typeof getMovieFilters>>;
