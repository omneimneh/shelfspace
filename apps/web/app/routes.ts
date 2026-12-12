import { type RouteConfig, route } from '@react-router/dev/routes';
import { adminRoutes } from './admin/routes.ts';
import { siteRoutes } from './site/routes.ts';

export default [
  // Both areas show uploaded images.
  route('images/:name', './image.ts'),
  ...siteRoutes,
  ...adminRoutes,
] satisfies RouteConfig;
