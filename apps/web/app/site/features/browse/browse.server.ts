import { graphql } from '@shelfspace/api-client/graphql';
import { request as ask } from '@shelfspace/api-client/request.server';
import { getMovieFilters } from '../catalog/catalog.server.ts';
import { movieFields } from '../catalog/movie.ts';
import { loadPage } from '../catalog/pages.ts';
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

export async function browseMovies(url: URL) {
  const selection = readSelection(url.searchParams, await getMovieFilters());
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
  const page = await loadPage(url, async (part) => {
    const { movies } = await ask(BrowseQuery, { filter, sort, ...part });
    return { movies: movies.movies, count: movies.totalCount };
  });
  return {
    ...selection,
    sort: sort.toLowerCase(),
    ...page,
  };
}

export type BrowseResult = Awaited<ReturnType<typeof browseMovies>>;
