# Import movies in admin

Editors bring in movies from Wikidata or from a CSV file. Every import starts as a draft.

## Code map
- `apps/api/src/features/import/wikimedia-api.ts`: asks Wikidata and Commons, and keeps to their limits
- `apps/api/src/features/import/wikidata-movies.ts`, `commons-posters.ts`: turn their answers into movies and posters
- `apps/api/src/features/import/matches.ts`: finds movies that we may already have
- `apps/api/src/features/import/import-queries.ts`, `import-changes.ts`: what the API offers
- `apps/web/app/admin/features/import/`: the page, the choices, and the CSV reader

## How it works
1. An editor searches Wikidata, pastes Wikidata or IMDb ids, or picks a CSV file. The page has a template for the file.
2. The page shows each movie, its free poster, and whether the catalog may have it already.
3. New movies are switched on. Possible duplicates stay out until the editor compares the facts and decides.
4. The API loads each chosen movie again, copies its poster to our image store, and saves a draft.
5. "Fill in missing details" adds facts to a movie that we have. It never replaces a fact.

## Rules
- The same IMDb page means the same movie. The same title and year mean a possible duplicate.
- Facts come from Wikidata under CC0. We do not copy descriptions, because Wikipedia text has another license.
- A poster comes in only if Commons gives it a license from our list. Creative Commons posters also need an author.
- The API never takes facts or image addresses from the browser for a Wikidata movie. It takes only the id.
- Commons license labels can be wrong. Check a poster before you publish its movie.
- Whoever imports a CSV file must have the rights to its content. Posters are added later in the form.

## Limits
Wikimedia allows 200 requests in a minute for a program that names a public contact page, and only 10 for others.
Set `CONTACT_URL` for local work. The API sends one request at a time, waits between them, and remembers movies for 15 minutes.
One search finds up to 12 movies, one list can have up to 30 ids, and one file can have up to 200.

## Test
`pnpm --filter @shelfspace/api test import`
`pnpm --filter @shelfspace/web test import`
The tests use made-up answers, so they never call Wikimedia.
