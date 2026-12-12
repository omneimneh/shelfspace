# Home page

The first page visitors see. It helps them pick a movie fast, by service, genre, or release year.

## Code map
- `apps/web/app/site/pages/home.tsx`: the route, its loader, and its metadata
- `apps/web/app/site/features/home/`: one component per section, and the loader data
- `apps/web/app/site/features/catalog/`: the movie type, grouping, and loading from the API
- `apps/web/app/site/features/shell/`: the top bar, footer, and message pages
- `apps/web/app/site/features/cookies/`: cookie choices and the consent dialog
- `apps/web/app/site/features/trailers/`: the trailer dialog

## How it works
1. The loader builds the sections on the server, so search engines get full HTML.
2. Featured movies show a scene, the trailer button, and a film strip to switch movies.
3. Shelves group movies by streaming service and genre. Filters change the shelf without a new request.
4. The time machine shows movies from a range of years. It starts at the 10 years with the most movies.
5. Critic scores appear only when `SHOW_CRITIC_SCORES=true`.

## Rules
- The site keeps the catalog for a minute, so a change in admin takes about that long to show. Movie pages and Browse results are always current.
- Streaming services are invented until real data is imported. The page says so under the services shelf.
- The page loads every movie at once. This suits a few hundred movies, and not thousands.
- A trailer loads from YouTube only after the visitor agrees. The answer is kept for six months.
- The admin link shows only for users who can open admin. The API still checks every request.
- Service buttons show names without logos. See [decisions.md](../decisions.md).
- Empty sections stay hidden.

## Test
`pnpm --filter @shelfspace/web test`
