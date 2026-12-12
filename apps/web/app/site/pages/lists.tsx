import { Button } from '@shelfspace/ui/button';
import { useEffect, useRef } from 'react';
import { data, Link } from 'react-router';
import { requireViewer } from '../features/account/viewer.server.ts';
import { MoreMovies } from '../features/catalog/more-movies.tsx';
import { PreviousMovies } from '../features/catalog/previous-movies.tsx';
import { useMoviePages } from '../features/catalog/use-movie-pages.ts';
import { CustomListActions } from '../features/lists/custom-list-actions.tsx';
import {
  changeCustomList,
  getCustomList,
  getListMenu,
} from '../features/lists/custom-lists.server.ts';
import { ListMenu } from '../features/lists/list-menu.tsx';
import { type ListName, listNames } from '../features/lists/list-name.ts';
import {
  CustomListedMovie,
  ListedMovie,
} from '../features/lists/listed-movie.tsx';
import { getList, setList } from '../features/lists/lists.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/lists';

/** The address shows the Watchlist, "watched", or the id of a custom list. */
export async function loader({ request, url }: Route.LoaderArgs) {
  await requireViewer(request, url);
  const show = url.searchParams.get('show');
  const own: ListName | null =
    show === 'watched' ? 'WATCHED' : show ? null : 'WATCHLIST';
  const [menu, page] = await Promise.all([
    getListMenu(request),
    own ? getList(request, url, own) : getCustomList(request, url, show ?? ''),
  ]);
  const custom = menu.customLists.find(({ id }) => id === show);
  if (!own && !custom) throw data(null, { status: 404 });
  return {
    ...page,
    own,
    custom: custom && { id: custom.id, name: custom.name },
    name: own ? listNames[own] : (custom?.name ?? ''),
    items: [
      {
        name: listNames.WATCHLIST,
        count: menu.watchlist.totalCount,
        to: paths.lists,
      },
      {
        name: listNames.WATCHED,
        count: menu.watched.totalCount,
        to: paths.watched,
      },
      ...menu.customLists.map(({ id, name, movieCount }) => ({
        name,
        count: movieCount,
        to: paths.customList(id),
      })),
    ],
  };
}

export async function action({ request, url }: Route.ActionArgs) {
  await requireViewer(request, url);
  const form = await request.formData();
  const change = form.has('intent') ? changeCustomList : setList;
  return { problem: await change(request, form) };
}

export const meta = ({ loaderData, matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: loaderData?.name ?? 'My lists',
    description: 'The movies you want to watch, and the ones you have seen.',
    path: paths.lists,
    isPrivate: true,
  });

const invites: Record<ListName, string> = {
  WATCHLIST: 'Nothing is waiting for you yet. Add a movie you want to see.',
  WATCHED: 'You have not marked a movie as watched yet.',
};
const CUSTOM_INVITE =
  'This list is empty. Open a movie, and choose “Add to a list”.';

export default function Lists({ loaderData }: Route.ComponentProps) {
  const { own, custom, name, items, count, lastPage } = loaderData;
  const shown = useMoviePages(loaderData);
  const summary = useFocusAfterRemoval(shown.list, shown.movies.length);
  const current = own
    ? { WATCHLIST: paths.lists, WATCHED: paths.watched }[own]
    : paths.customList(custom?.id ?? '');
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-8 gutter pt-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:pt-14">
      <ListMenu items={items} current={current} />
      <section aria-labelledby="list-name">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1
            id="list-name"
            className="title text-[clamp(44px,6.4vw,92px)] wrap-anywhere"
          >
            {name}
          </h1>
          {custom ? <CustomListActions key={custom.id} list={custom} /> : null}
        </div>
        <p
          ref={summary}
          tabIndex={-1}
          aria-live="polite"
          className="mt-3 text-[17px] text-muted outline-none"
        >
          {count === 1 ? '1 movie' : `${count} movies`}
        </p>
        {count > 0 ? (
          <PreviousMovies key={shown.list} shown={shown}>
            <ul
              aria-label={name}
              className="mt-7 grid gap-4 md:grid-cols-2 md:gap-5 2xl:grid-cols-3"
            >
              {shown.movies.map((movie) =>
                custom ? (
                  <CustomListedMovie
                    key={movie.slug}
                    movie={movie}
                    list={custom}
                    onGone={shown.remove}
                  />
                ) : (
                  <ListedMovie
                    key={movie.slug}
                    movie={movie}
                    on={own ?? 'WATCHLIST'}
                    onGone={shown.remove}
                  />
                ),
              )}
            </ul>
          </PreviousMovies>
        ) : (
          <div className="py-12">
            <p className="mb-6 max-w-lg text-xl">
              {own ? invites[own] : CUSTOM_INVITE}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild>
                <Link to={paths.movies}>Browse movies</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to={paths.reel}>Spin the reel</Link>
              </Button>
            </div>
          </div>
        )}
        <MoreMovies shown={shown} lastPage={lastPage} count={count} />
      </section>
    </div>
  );
}

/** A removed movie takes its button along, so the keyboard needs a new place. */
function useFocusAfterRemoval(list: string, count: number) {
  const target = useRef<HTMLParagraphElement>(null);
  const last = useRef({ list, count });
  useEffect(() => {
    const isRemoval = last.current.list === list && count < last.current.count;
    last.current = { list, count };
    if (isRemoval && document.activeElement === document.body)
      target.current?.focus({ preventScroll: true });
  }, [list, count]);
  return target;
}
