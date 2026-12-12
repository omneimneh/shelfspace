import { type RouteConfigEntry, relative } from '@react-router/dev/routes';

const { index, layout, route } = relative(import.meta.dirname);

const unfinished = (path: string) =>
  route(path, './pages/unfinished.tsx', { id: `unfinished-${path}` });

export const siteRoutes: RouteConfigEntry[] = [
  route('robots.txt', './pages/robots.ts'),
  route('sitemap.xml', './pages/sitemap.ts'),
  route('suggestions', './pages/suggestions.ts'),
  layout('./layout.tsx', [
    index('./pages/home.tsx'),
    route('credits', './pages/credits.tsx'),
    route('lists', './pages/lists.tsx'),
    layout('./pages/account-layout.tsx', [
      route('sign-in', './pages/sign-in.tsx'),
      route('sign-up', './pages/sign-up.tsx'),
      route('verify-email', './pages/verify-email.tsx'),
      route('forgot-password', './pages/forgot-password.tsx'),
      route('reset-password', './pages/reset-password.tsx'),
    ]),
    route('sign-out', './pages/sign-out.ts'),
    route('movies', './pages/browse.tsx'),
    route('movies/:slug', './pages/movie.tsx'),
    route('reel', './pages/reel.tsx'),
    unfinished('privacy'),
    unfinished('terms'),
    route('*', './pages/not-found.tsx'),
  ]),
];
