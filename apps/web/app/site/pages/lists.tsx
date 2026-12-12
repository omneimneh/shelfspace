import { Button } from '@shelfspace/ui/button';
import { ShelfGrid } from '@shelfspace/ui/shelf-grid';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { requireViewer } from '../features/account/viewer.server.ts';
import { type ListName, listNames } from '../features/lists/list-name.ts';
import { ListedMovie } from '../features/lists/listed-movie.tsx';
import { getList, setList } from '../features/lists/lists.server.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/lists';

export async function loader({ request }: Route.LoaderArgs) {
  await requireViewer(request);
  const show = new URL(request.url).searchParams.get('show');
  const name: ListName = show === 'watched' ? 'WATCHED' : 'WATCHLIST';
  return { name, ...(await getList(request, name)) };
}

export async function action({ request }: Route.ActionArgs) {
  await requireViewer(request);
  return { problem: await setList(request) };
}

export const meta = ({ loaderData }: Route.MetaArgs) => [
  { title: `${listNames[loaderData?.name ?? 'WATCHLIST']} | Shelfspace` },
  { name: 'robots', content: 'noindex' },
];

const tabs: { name: ListName; to: string }[] = [
  { name: 'WATCHLIST', to: paths.lists },
  { name: 'WATCHED', to: paths.watched },
];

const invites: Record<ListName, string> = {
  WATCHLIST: 'Nothing is waiting for you yet. Add a movie you want to see.',
  WATCHED: 'You have not marked a movie as watched yet.',
};

export default function Lists({ loaderData }: Route.ComponentProps) {
  const { name, movies, count, nextPage } = loaderData;
  const summary = useFocusAfterRemoval(name, movies.length);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 gutter pt-10 md:pt-14">
        <h1 className="title text-[clamp(52px,9vw,120px)]">My lists</h1>
        <nav aria-label="Lists" className="flex gap-2.5">
          {tabs.map((tab) => (
            <Button key={tab.name} asChild variant="secondary">
              <Link
                to={tab.to}
                aria-current={tab.name === name ? 'page' : undefined}
              >
                {listNames[tab.name]}
              </Link>
            </Button>
          ))}
        </nav>
      </div>
      <p
        ref={summary}
        tabIndex={-1}
        aria-live="polite"
        className="mt-6 gutter text-[17px] font-semibold outline-none"
      >
        {count === 1 ? '1 movie' : `${count} movies`}
      </p>
      {count > 0 ? (
        <ShelfGrid key={name} label={listNames[name]}>
          {movies.map((movie) => (
            <ListedMovie key={movie.slug} movie={movie} on={name} />
          ))}
        </ShelfGrid>
      ) : (
        <div className="gutter py-14">
          <p className="mb-6 max-w-lg text-xl">{invites[name]}</p>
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
      {nextPage ? (
        <div className="flex justify-center gutter pt-4">
          <Button asChild variant="secondary">
            <Link
              to={paths.list(name === 'WATCHED', nextPage)}
              replace
              preventScrollReset
            >
              Show more movies
            </Link>
          </Button>
        </div>
      ) : null}
    </>
  );
}

/** A removed movie takes its button along, so the keyboard needs a new place. */
function useFocusAfterRemoval(name: ListName, count: number) {
  const target = useRef<HTMLParagraphElement>(null);
  const last = useRef({ name, count });
  useEffect(() => {
    const isRemoval = last.current.name === name && count < last.current.count;
    last.current = { name, count };
    if (isRemoval && document.activeElement === document.body)
      target.current?.focus({ preventScroll: true });
  }, [name, count]);
  return target;
}
