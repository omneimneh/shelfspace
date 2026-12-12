import { type RouteConfigEntry, relative } from '@react-router/dev/routes';

const { route } = relative(import.meta.dirname);

export const adminRoutes: RouteConfigEntry[] = [
  route('admin', './pages/home.tsx'),
];
