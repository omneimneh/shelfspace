import { Outlet } from 'react-router';
import type { Route } from './+types/layout';
import { getViewer } from './features/account/viewer.ts';
import { decadeOf, groupMovies } from './features/catalog/groups.ts';
import { sampleMovies } from './features/catalog/sample-movies.ts';
import { readChoices } from './features/cookies/cookie-choices.ts';
import { CookieProvider } from './features/cookies/cookie-provider.tsx';
import { SiteFooter } from './features/shell/site-footer.tsx';
import { SiteHeader } from './features/shell/site-header.tsx';

export function loader({ request }: Route.LoaderArgs) {
  const names = (groups: { name: string }[]) => groups.map(({ name }) => name);
  return {
    viewer: getViewer(request),
    cookieChoices: readChoices(request.headers.get('Cookie')),
    genres: names(groupMovies(sampleMovies, (movie) => movie.genre)),
    decades: names(groupMovies(sampleMovies, (movie) => decadeOf(movie.year))),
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
