import type { RouteConfig } from '@react-router/dev/routes';
import { adminRoutes } from './admin/routes.ts';
import { siteRoutes } from './site/routes.ts';

export default [...siteRoutes, ...adminRoutes] satisfies RouteConfig;
