# Browse page

Lists the whole catalog at `/movies`. Visitors narrow it down with a sentence, such as "Show me drama from the 1950s on Netflix".

## Code map
- `apps/web/app/site/pages/browse.tsx`: the route, its loader, and its metadata
- `apps/web/app/site/features/catalog/`: `pages.ts` loads one page, and `use-movie-pages.ts` collects them. My lists uses them too
- `apps/web/app/site/features/search/`: the search field and its suggestions
- `apps/web/app/site/features/browse/`: the form, the filter logic, and the heading text
- `apps/api/src/features/movies/`: the filters, search, and sorting. See [api.md](api.md).

## How it works
1. The address holds every choice: `genre`, `decade`, `service`, `country`, `length`, `access`, `trailer`, `q`, `sort`, and `page`. Any result can be shared.
2. The API filters and sorts, and sends 24 movies per page. The next page loads just before the visitor reaches the end.
3. Only the page in the address loads, with one API request. The page keeps the movies it already has.
4. A page that is too high goes to the last one.
5. The search covers titles, directors, and cast. It ignores accents and case, and every word must match.
6. Suggestions appear while someone types. Without JavaScript, search works with the Enter key.

## Rules
- Every fifth page waits for a press on "Show more movies", so people can reach the footer.
- "Show previous movies" appears when the first page on screen is not page 1. The movies on screen stay in place.
- Every column count of `ShelfGrid` divides 24, so earlier pages never move movies sideways.
- The browser must not hold the scroll position itself. It would keep the end in view, and load every page.
- A movie never shows twice, even if the catalog changes between pages.
- Pass the `url` of a loader to `loadPage`. `request.url` can end in `.data`.
- Unknown filter values are ignored, so an old link still shows movies.
- Sorting by critic score exists only when `SHOW_CRITIC_SCORES=true`.
- Pages with a search or a fine filter are `noindex`, because their addresses are endless.

## Test
`pnpm --filter @shelfspace/web test browse`
