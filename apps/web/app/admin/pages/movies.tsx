import { Button } from '@shelfspace/ui/button';
import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Plus } from '@shelfspace/ui/icons';
import { Link, useFetcher, useSearchParams } from 'react-router';
import { DraftShelf } from '../features/movies/draft-shelf.tsx';
import { FilterRow } from '../features/movies/filter-row.tsx';
import { MovieTable } from '../features/movies/movie-table.tsx';
import { changeMovies, loadMovies } from '../features/movies/movies.server.ts';
import { statuses } from '../features/movies/statuses.ts';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { ListSearch } from '../features/shell/list-search.tsx';
import { PageLinks } from '../features/shell/page-links.tsx';
import { paths } from '../paths.ts';
import type { Route } from './+types/movies';

export const meta = () => adminMeta('Movies');

export const loader = ({ request }: Route.LoaderArgs) => loadMovies(request);

export const action = ({ request }: Route.ActionArgs) => changeMovies(request);

const HELP =
  'Visitors cannot see drafts. A movie can go live once it has a synopsis and a poster.';

export default function Movies({ loaderData }: Route.ComponentProps) {
  const { search, statusName, page, pageCount, readyCount } = loaderData;
  const { movies, drafts, permissions, filters, count } = loaderData;
  const change = useFetcher<typeof action>();
  const [, setQuery] = useSearchParams();
  const canPublish = permissions.includes('PUBLISH_MOVIES');

  const send = (intent: string, movieId = '') =>
    change.submit({ intent, movieId }, { method: 'post' });
  const publish = ({ id }: { id: string }) => send('publish', id);
  const pickStatus = (name: string) =>
    setQuery(
      (query) => {
        query.set('status', name);
        query.delete('page');
        return query;
      },
      { preventScrollReset: true },
    );
  return (
    <AdminPage
      title="Movies"
      note={(change.state === 'idle' && change.data?.note) || HELP}
      action={
        <div className="flex flex-wrap gap-3">
          {canPublish && readyCount > 0 ? (
            <Button variant="secondary" onClick={() => send('publish-ready')}>
              {readyCount === 1
                ? 'Publish 1 ready draft'
                : `Publish ${readyCount} ready drafts`}
            </Button>
          ) : null}
          {permissions.includes('EDIT_MOVIES') ? (
            <Button asChild>
              <Link to={paths.newMovie}>
                <Plus aria-hidden="true" />
                Add movie
              </Link>
            </Button>
          ) : null}
        </div>
      }
    >
      {drafts.length ? (
        // The shelf has its own side padding, so it starts at the page edge.
        <div className="mx-[calc(-1*max(1rem,3vw))]">
          <DraftShelf
            drafts={drafts}
            onPublish={canPublish ? publish : undefined}
          />
        </div>
      ) : null}
      <section aria-label="Catalog" className="mt-10">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <h2 className="text-[26px] font-extrabold tracking-tight">Catalog</h2>
          <ChoiceGroup
            label="Status"
            options={statuses.map(({ name }) => name)}
            value={[statusName]}
            onChange={([name = 'All']) => pickStatus(name)}
          />
          <ListSearch label="Search titles and people" words={search} />
        </div>
        <div className="mt-3">
          <FilterRow {...filters} />
        </div>
        <p aria-live="polite" className="mt-3 text-muted">
          {count === 1 ? '1 movie' : `${count} movies`}
        </p>
        {movies.length ? (
          <div className="mt-5">
            <MovieTable
              movies={movies}
              canPublish={canPublish}
              showsScores={loaderData.showsScores}
              onPublish={publish}
              onUnpublish={({ id }) => send('unpublish', id)}
            />
          </div>
        ) : (
          <p className="mt-8 text-lg">
            No movies match. Try fewer filters or other words.
          </p>
        )}
        <PageLinks page={page} pageCount={pageCount} />
      </section>
    </AdminPage>
  );
}
