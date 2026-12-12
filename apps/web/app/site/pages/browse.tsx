import { ShelfGrid } from '@shelfspace/ui/shelf-grid';
import { Link, useNavigation } from 'react-router';
import { BrowseForm } from '../features/browse/browse-form.tsx';
import {
  type BrowseResult,
  browseMovies,
} from '../features/browse/browse.server.ts';
import { describeSelection } from '../features/browse/describe.ts';
import { MoreMovies } from '../features/catalog/more-movies.tsx';
import { MovieItem } from '../features/catalog/movie-item.tsx';
import { toPage } from '../features/catalog/pages.ts';
import { PreviousMovies } from '../features/catalog/previous-movies.tsx';
import { useMoviePages } from '../features/catalog/use-movie-pages.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/browse';

export async function loader({ url }: Route.LoaderArgs) {
  return { result: await browseMovies(url) };
}

const filtersOf = ({ genre, decade, service }: BrowseResult) => ({
  genre: genre.picked?.name,
  decade: decade.picked?.name,
  service: service.picked?.name,
});

/** Words and fine filters make endless lists, so they never get a page of their own. */
const isNarrowed = (result: BrowseResult) =>
  Boolean(
    result.words ||
    result.country.picked ||
    result.length.picked ||
    result.access.picked ||
    result.hasTrailer,
  );

export const meta = ({ loaderData, matches }: Route.MetaArgs) => {
  if (!loaderData) return [];
  const { result } = loaderData;
  const filters = filtersOf(result);
  const heading = describeSelection(filters);
  const isFiltered = Object.values(filters).some(Boolean);
  const path = isFiltered ? paths.moviesBy(filters) : `${paths.movies}?`;
  return pageMeta(matches, {
    title: result.page > 1 ? `${heading}, page ${result.page}` : heading,
    description: `${heading}. See posters, cast, trailers, and where to watch.`,
    path: result.page > 1 ? toPage(path, result.page) : path.replace(/\?$/, ''),
    isPrivate: isNarrowed(result) || result.count === 0,
  });
};

export default function Browse({ loaderData }: Route.ComponentProps) {
  const { result } = loaderData;
  const { count, lastPage, words } = result;
  const shown = useMoviePages(result);
  const next = useNavigation().location;
  // More movies join the shelf, so only a new selection dims the shelf.
  const busy =
    next?.pathname === paths.movies &&
    !new URLSearchParams(next.search).has('page');
  const filters = filtersOf(result);
  const country = result.country.picked?.name;
  const heading = describeSelection({ ...filters, country, words });
  const isFiltered = isNarrowed(result) || Object.values(filters).some(Boolean);

  return (
    <>
      <h1 className="sr-only">{heading}</h1>
      <BrowseForm result={result} />
      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-6 gutter">
        <p aria-live="polite" className="text-[17px] font-semibold">
          {count === 1 ? '1 movie' : `${count} movies`}
        </p>
        {isFiltered ? (
          <Link
            to={paths.movies}
            preventScrollReset
            className="inline-flex min-h-11 items-center font-extrabold text-accent hover:text-foreground"
          >
            Show everything
          </Link>
        ) : null}
      </div>
      {count > 0 ? (
        <PreviousMovies shown={shown}>
          <ShelfGrid label={heading} busy={busy}>
            {shown.movies.map((movie) => (
              <MovieItem key={movie.slug} movie={movie} />
            ))}
          </ShelfGrid>
        </PreviousMovies>
      ) : (
        <p className="gutter py-20 text-xl">
          This shelf is empty. Try fewer filters or other words.
        </p>
      )}
      <MoreMovies shown={shown} lastPage={lastPage} count={count} />
      <p className="gutter pt-8 text-[15px] text-muted">
        Sample data. Real streaming services will follow.
      </p>
    </>
  );
}
