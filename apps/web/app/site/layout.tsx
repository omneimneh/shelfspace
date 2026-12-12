import { Outlet } from 'react-router';
import type { Route } from './+types/layout';
import { getViewer } from './features/account/viewer.ts';
import {
  getMovieFilters,
  type MovieFilters,
} from './features/catalog/catalog.server.ts';
import { readChoices } from './features/cookies/cookie-choices.ts';
import { CookieProvider } from './features/cookies/cookie-provider.tsx';
import { MessagePage } from './features/shell/message-page.tsx';
import { SiteFooter } from './features/shell/site-footer.tsx';
import { SiteHeader } from './features/shell/site-header.tsx';

/** One movie alone looks like a mistake behind a link. */
const FEWEST_MOVIES = 2;

export async function loader({ request }: Route.LoaderArgs) {
  // The footer can do without its links when the API is down.
  const filters = await getMovieFilters().catch(() => null);
  const names = (choices: MovieFilters['genres'] = []) =>
    choices
      .filter(({ movieCount }) => movieCount >= FEWEST_MOVIES)
      .map(({ name }) => name);
  return {
    viewer: getViewer(request),
    cookieChoices: readChoices(request.headers.get('Cookie')),
    genres: names(filters?.genres),
    decades: names(filters?.decades),
  };
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  const { viewer, cookieChoices, genres, decades } = loaderData;
  return (
    <CookieProvider initial={cookieChoices}>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-background"
      >
        Skip to content
      </a>
      <SiteHeader viewer={viewer} />
      <main id="content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter genres={genres} decades={decades} />
    </CookieProvider>
  );
}

export function ErrorBoundary() {
  return (
    <main>
      <title>Something went wrong | Shelfspace</title>
      <MessagePage title="Intermission">
        Something went wrong on our side. Please try again in a moment.
      </MessagePage>
    </main>
  );
}
