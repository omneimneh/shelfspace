# Movie page

Shows one movie at `/movies/<slug>`, so visitors can decide whether to watch it and where.

## Code map
- `apps/web/app/site/pages/movie.tsx`: the route, its loader, metadata, and the page for unknown movies
- `apps/web/app/site/features/movie/`: one component per section, and the loader data
- `apps/web/app/site/features/trailers/`: the trailer dialog
- `apps/web/app/site/features/catalog/sample-details.ts`: cast, crew, and overviews until the API exists

## How it works
1. The top shows a film frame. Movies without one show their poster in its own light.
2. Directors, cast, genres, and decades link to the browse page.
3. "What to watch next" groups other movies by a reason, such as the same director or actor.
4. Search engines get structured data for a schema.org `Movie`.

## Rules
- An unknown movie returns status 404.
- The trailer button shows only when we know an official trailer.
- We link to IMDb for its rating and parents guide, and never copy them.
- Critic scores appear only when `SHOW_CRITIC_SCORES=true`.
- Streaming availability is invented until the API exists. The page says so.
- Watchlist and "Mark as watched" lead to sign in until accounts exist.

## Test
`pnpm --filter @shelfspace/web test movie`
