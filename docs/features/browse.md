# Browse page

Lists the whole catalog at `/movies`. Visitors narrow it down with a sentence, such as "Show me drama from the 1950s on Netflix".

## Code map
- `apps/web/app/site/pages/browse.tsx`: the route, its loader, and its metadata
- `apps/web/app/site/features/browse/`: the form, the filter logic, and the heading text
- `apps/api/src/features/movies/`: the filters, search, and sorting. See [api.md](api.md).

## How it works
1. The address holds every choice: `genre`, `decade`, `service`, `q`, `sort`, and `page`. Any result can be shared.
2. The API filters and sorts, and sends 24 movies per page. The next page loads just before the visitor reaches the end.
3. The search covers titles, directors, and cast. It ignores accents and case, and every word must match.
4. Without JavaScript, the search still works with the Enter key.

## Rules
- Every fifth page waits for a press on "Show more movies", so people can reach the footer.
- Unknown filter values are ignored, so an old link still shows movies.
- Sorting by critic score exists only when `SHOW_CRITIC_SCORES=true`.
- Pages with a search are `noindex`, because their addresses are endless.

## Test
`pnpm --filter @shelfspace/web test browse`
