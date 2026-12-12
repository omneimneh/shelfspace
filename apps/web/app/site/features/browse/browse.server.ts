import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { getMovieFilters } from '../catalog/catalog.server.ts';
import { movieFields } from '../catalog/movie.ts';
import { offsetsUpTo } from '../catalog/pages.ts';
import { readSelection } from './selection.ts';

const BrowseQuery = graphql(
  `
    query Browse(
      $filter: MovieFilter!
      $sort: MovieSort!
      $limit: Int!
      $offset: Int!
    ) {
      movies(filter: $filter, sort: $sort, limit: $limit, offset: $offset) {
        totalCount
        movies {
          ...MovieFields
        }
      }
    }
  `,
  [movieFields],
);

export async function browseMovies(query: URLSearchParams) {
  const { page, ...selection } = readSelection(query, await getMovieFilters());
  const { genre, decade, service, words, sort } = selection;
  const { country, length, access, hasTrailer } = selection;
  const filter = {
    genre: genre.picked?.slug ?? null,
    decade: decade.picked?.slug ?? null,
    service: service.picked?.slug ?? null,
    country: country.picked?.name ?? null,
    minMinutes: length.picked?.least ?? null,
    maxMinutes: length.picked?.most ?? null,
    access: access.picked?.value ?? null,
    hasTrailer: hasTrailer || null,
    search: words || null,
  };
  const pages = await Promise.all(
    offsetsUpTo(page).map(async (part) => {
      const { movies } = await request(BrowseQuery, { filter, sort, ...part });
      return movies;
    }),
  );
  const movies = pages.flatMap((part) => part.movies);
  const count = pages[0]?.totalCount ?? 0;
  return {
    ...selection,
    sort: sort.toLowerCase(),
    movies,
    count,
    nextPage: movies.length < count ? page + 1 : null,
  };
}

export type BrowseResult = Awaited<ReturnType<typeof browseMovies>>;
