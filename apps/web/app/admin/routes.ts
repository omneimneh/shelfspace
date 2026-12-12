import { type RouteConfigEntry, relative } from '@react-router/dev/routes';

const { index, layout, prefix, route } = relative(import.meta.dirname);

export const adminRoutes: RouteConfigEntry[] = prefix('admin', [
  layout('./layout.tsx', [
    index('./pages/home.tsx'),
    route('movies', './pages/movies.tsx'),
    route('movies/new', './pages/new-movie.tsx'),
    route('movies/:movieId', './pages/movie.tsx'),
    route('import', './pages/import.tsx'),
    route('members', './pages/members.tsx'),
    route('roles', './pages/roles.tsx', [
      index('./pages/first-role.ts'),
      route('new', './pages/new-role.tsx'),
      route(':roleId', './pages/role.tsx'),
    ]),
    route('*', './pages/not-found.ts'),
  ]),
]);
