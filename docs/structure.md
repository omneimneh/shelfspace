# Project structure

One repository with pnpm workspaces. The reasons are in [DECISIONS.md](../DECISIONS.md).

## Map

| Path | Responsibility |
| --- | --- |
| `apps/web/app/site/` | Pages and features for visitors and members |
| `apps/web/app/admin/` | Pages and features for catalog and user management |
| `apps/web/app/root.tsx`, `routes.ts` | The thin shell that joins both areas |
| `apps/api/` | The Node API, and later the database schema and seed. Empty until its framework is chosen. |
| `packages/ui/` | The design system and shared components |

## Boundaries

- `site` and `admin` never import from each other.
- Both may import from `@shelfspace/ui`. That package knows nothing about the apps, data fetching, or routes.
- Code needed by both areas goes into a package. Do not add a shared folder inside `apps/web`.
- Admin URLs start with `/admin`. Hiding an admin page is not security, so the API checks every permission.

A lint rule in `biome.json` fails the checks when an import crosses the site and admin boundary.

## Features

Each area has its own route list in `routes.ts`, and its page files in `pages/`. Put a feature in `site/features/<name>/` or `admin/features/<name>/`, with its components, data access, and tests together.
Use the same feature name in the API, so both sides are easy to find.

## Move admin to its own app

1. Create `apps/admin`. Copy the config files and `app/root.tsx` from `apps/web`.
2. Move the `apps/web/app/admin/` folder to `apps/admin/app/admin/`.
3. Export `adminRoutes` from `apps/admin/app/routes.ts`, and remove it from `apps/web/app/routes.ts`.

No file inside the admin folder should need to change. If it does, the boundary has been broken.
