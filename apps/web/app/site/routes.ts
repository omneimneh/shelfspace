import { type RouteConfigEntry, relative } from '@react-router/dev/routes';

const { index, layout, route } = relative(import.meta.dirname);

const unfinished = (path: string) =>
  route(path, './pages/unfinished.tsx', { id: `unfinished-${path}` });

export const siteRoutes: RouteConfigEntry[] = [
  layout('./layout.tsx', [
    index('./pages/home.tsx'),
    route('credits', './pages/credits.tsx'),
    route('lists', './pages/lists.tsx'),
    route('sign-in', './pages/sign-in.tsx'),
    route('movies', './pages/browse.tsx'),
    route('movies/:slug', './pages/movie.tsx'),
    unfinished('reel'),
    unfinished('privacy'),
    unfinished('terms'),
    route('*', './pages/not-found.tsx'),
  ]),
];
