# My lists

Every member has two private lists at `/lists`: Watchlist and Watched.

## Code map
- `apps/api/src/features/lists/`: the `setList` mutation, and the lists on `Viewer`
- `apps/web/app/site/pages/lists.tsx`: the page, and the one action that changes a list
- `apps/web/app/site/features/lists/`: the buttons for other pages, and the calls to the API

## How it works
1. `ListEntry` holds one row for each member and movie, so a movie is on one list at a time.
2. "Watched" moves a movie off the Watchlist. A second press takes it off the list.
3. Buttons change at once, and go back if the API refuses.
4. A page asks for the lists of only the movies it shows buttons for, in one call.

## Rules
- Lists are only reachable from `viewer`, so nobody can ask for the list of someone else.
- Guests go to sign in, and then return to the same page.
- Unpublished movies leave the lists, and return when someone publishes them again.
- Changing the list of a draft answers the same as for an unknown movie.
- Deleting a member or a movie deletes its entries.
- Without JavaScript, a press opens `/lists` with the change in place.

## Test
`pnpm --filter @shelfspace/api test lists`
