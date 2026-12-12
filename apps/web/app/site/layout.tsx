import { SkipLink } from '@shelfspace/ui/skip-link';
import type { Route } from './+types/layout';
import { getViewer } from './features/account/viewer.server.ts';
import { getPopularFilters } from './features/catalog/popular-filters.server.ts';
import { readChoices } from './features/cookies/cookie-choices.ts';
import { CookieProvider } from './features/cookies/cookie-provider.tsx';
import { MessagePage } from './features/shell/message-page.tsx';
import { PageContent } from './features/shell/page-content.tsx';
import { SiteFooter } from './features/shell/site-footer.tsx';
import { SiteHeader } from './features/shell/site-header.tsx';

export async function loader({ request }: Route.LoaderArgs) {
  // The header and footer still work when the API is down.
  const [filters, viewer] = await Promise.all([
    getPopularFilters().catch(() => null),
    getViewer(request).catch(() => null),
  ]);
  return {
    siteUrl: process.env.SITE_URL,
    viewer,
    cookieChoices: readChoices(request.headers.get('Cookie')),
    genres: filters?.genres ?? [],
    decades: filters?.decades ?? [],
  };
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  const { viewer, cookieChoices, genres, decades } = loaderData;
  return (
    <CookieProvider initial={cookieChoices}>
      <SkipLink target="content" />
      <SiteHeader viewer={viewer} />
      <main id="content" tabIndex={-1} className="outline-none">
        <PageContent />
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
