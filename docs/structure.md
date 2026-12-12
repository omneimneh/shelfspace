# Project structure

One repository with pnpm workspaces. The reasons are in [decisions.md](decisions.md).

## Map

| Path | Responsibility |
| --- | --- |
| `apps/web/app/site/` | Pages and features for visitors and members |
| `apps/web/app/admin/` | Pages and features for catalog and user management |
| `apps/web/app/root.tsx`, `routes.ts` | The thin shell that joins both areas |
| `apps/api/` | The GraphQL API, the database schema, and the seed. See [features/api.md](features/api.md). |
| `apps/e2e/` | Journeys through the built site in a real browser. `apps/api/src/testing/serve.ts` runs their API. |
| `packages/emails/` | The design of every email. `pnpm emails` renders it to files for the API. |
| `packages/api-client/` | How the site and admin servers call the API, with typed queries |
| `packages/ui/` | The design system and shared components, with its own Storybook and tests |

## Boundaries

- `site` and `admin` never import from each other.
- Both may import from `@shelfspace/api-client` and `@shelfspace/ui`. The `ui` package knows nothing about the apps, data fetching, or routes.
- Code needed by both areas goes into a package. Do not add a shared folder inside `apps/web`.
- Admin URLs start with `/admin`. Hiding an admin page is not security, so the API checks every permission.

Everything in `packages/ui` is a generic part, such as a shelf or a dialog. Its API rules are in [design-system.md](design-system.md). Movie data and URLs stay in the app.

A lint rule in `biome.json` fails the checks when an import crosses the site and admin boundary.

## Features

Each area has its own route list in `routes.ts`, and its page files in `pages/`. Put a feature in `site/features/<name>/` or `admin/features/<name>/`, with its components, data access, and tests together.
Use the same feature name in the API, so both sides are easy to find.

## Design system folders

Components live in `packages/ui/src/<group>/<component>/`, with their story and tests beside them.

| Group | Contents |
| --- | --- |
| `foundations` | Colors, type, fonts, and the icon list |
| `controls` | Buttons, choice groups, search, and switches |
| `overlays` | Dialogs and menus |
| `layout` | Top bar, footer, logo, tables, and message pages |
| `cinema` | Shelves, scenes, film strips, the range dial, and other movie parts |
| `gestures` | Shared hooks for dragging and swiping, not components |

Each component has its own entry in `package.json`, such as `@shelfspace/ui/button`. Add the entry when you add a component.

## Move admin to its own app

1. Create `apps/admin`. Copy the config files and `app/root.tsx` from `apps/web`.
2. Move the `apps/web/app/admin/` folder to `apps/admin/app/admin/`.
3. Export `adminRoutes` from `apps/admin/app/routes.ts`, and remove it from `apps/web/app/routes.ts`.

Only the site links in `admin/paths.ts` should need to change. If more does, the boundary has been broken.
