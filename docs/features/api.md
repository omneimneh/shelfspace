# API and database

The GraphQL API owns all data. It serves the public movie catalog, and handles [accounts](accounts.md), [lists](lists.md), [admin](admin-movies.md), and [imports](import.md).
To write queries, read the [API guide](../api-guide.md).

## Code map
- `apps/api/prisma/schema.prisma`: the tables
- `apps/api/prisma/migrations/`: every change to the tables
- `apps/api/prisma/seed/`: the first movies
- `apps/api/src/graphql/`: the server, its limits, and the schema builder
- `apps/api/src/features/catalog/`: code that every kind of work shares, such as search
- `apps/api/src/features/movies/`: movie types and queries
- `apps/api/schema.graphql`: the schema as text. The site checks its queries against it.
- `packages/api-client/`: how the site and admin call the API

## How it works
1. `CatalogItem` holds what books and movies have in common. `Movie` holds movie-only facts.
2. The site's server calls the API. Browsers never do.
3. Pothos turns each query into few database queries, and Prisma runs them.
4. A search compares plain lowercase words with the stored `searchText`, so accents and case do not matter.
5. When the API does not answer, the site shows a page with status 503.

## Rules
- New items are drafts. Public queries start from `publishedMovies`, so drafts stay hidden.
- Critic scores are empty, and cannot be sorted by, unless `SHOW_CRITIC_SCORES=true`.
- Limits: 100 movies per page, 32 KB per request, 2 MB per image, and a maximum query depth and complexity.
- Only errors made with `badInput` explain themselves. All others say "Unexpected error."
- Supabase can serve tables over its own web API. Turn on row security for each new table. A test checks it.
- The seed adds missing movies, and never changes one that exists. Tests use only `movies.json`, which is small.

## Change the schema
1. Edit `schema.prisma`, and run `pnpm db:migrate --name <change>`.
2. Run `pnpm --filter @shelfspace/api test -u` to update `schema.graphql`.

## Test
`pnpm --filter @shelfspace/api test`
The tests run on PGlite, a Postgres inside Node, so they need no Docker. Images stay in memory.
