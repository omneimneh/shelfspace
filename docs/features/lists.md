# My lists

Every member has private lists at `/lists`: Watchlist, Watched, and up to 50 lists of their own.

## Code map
- `apps/api/src/features/lists/`: `lists.ts` for the Watchlist and Watched, and `custom-lists.ts` for lists that members make
- `apps/web/app/site/pages/lists.tsx`: the page, and the one action for every change
- `apps/web/app/site/features/lists/`: the buttons for other pages, and the calls to the API

## How it works
1. `ListEntry` holds one row for each member and movie, so a movie is on the Watchlist or on Watched.
2. `CustomListEntry` holds the movies of custom lists. A movie can be on any number of them.
3. "Watched" moves a movie off the Watchlist. A second press takes it off the list.
4. Buttons change at once, and go back if the API refuses.
5. A page asks for the lists of only the movies it shows buttons for, in one call.
6. "Add to a list" on a movie page puts it on custom lists, or makes a new one.
7. Pages load as they do on [Browse](browse.md). A removed movie leaves at once, on any page.

## Rules
- Lists are only reachable from `viewer`, so nobody can ask for the list of someone else.
- A change to the list of someone else answers the same as for a list that does not exist.
- Names are unique for each member, without case, and have up to 60 characters. A list has up to 1000 movies.
- Guests go to sign in, and then return to the same page.
- Unpublished movies leave the lists, and return when someone publishes them again.
- Changing the list of a draft answers the same as for an unknown movie.
- Deleting a member or a movie deletes its entries.
- Without JavaScript, a press opens `/lists` with the change in place.

## Test
`pnpm --filter @shelfspace/api test lists`
