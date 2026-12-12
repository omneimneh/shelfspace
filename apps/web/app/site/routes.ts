import { type RouteConfigEntry, relative } from '@react-router/dev/routes';

const { index } = relative(import.meta.dirname);

export const siteRoutes: RouteConfigEntry[] = [index('./pages/home.tsx')];
