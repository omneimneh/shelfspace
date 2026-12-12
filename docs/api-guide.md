# API guide

The GraphQL API holds the catalog, the members, and their lists. The site and admin use it, and nobody else can reach it in production.
Every type and field is in [schema.graphql](../apps/api/schema.graphql). To change the API, read [features/api.md](features/api.md).

## Try it

1. Run `pnpm dev`, and open http://localhost:4000/graphql. This editor completes field names, and shows the documentation beside the query. Production turns it off.
2. Paste a query from this page, and press the play button.
3. To ask as a member, sign in at http://localhost:5173 in the same browser. The API reads the same session cookie.

Without a browser, send JSON with `query` and `variables`:

```sh
curl http://localhost:4000/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"{ movies(limit: 3) { totalCount movies { title year } } }"}'
```

## Read the catalog

These queries need no account. They only return published movies.

Search, filter, and sort. Every word must match a title, a director, or an actor.

```graphql
query Thrillers {
  movies(
    filter: { genre: "thriller", decade: "1950s", search: "hitchcock" }
    sort: OLDEST
    limit: 24
    offset: 0
  ) {
    totalCount
    movies {
      slug
      title
      year
      directors
      poster {
        src
        license {
          name
        }
      }
    }
  }
}
```

Find the values for those filters.

```graphql
query Filters {
  movieFilters {
    genres {
      slug
      name
      movieCount
    }
    decades {
      slug
    }
    sorts
  }
}
```

Get one movie. The answer is `null` when the slug is unknown.

```graphql
query OneMovie {
  movie(slug: "charade") {
    title
    overview
    minutes
    cast {
      name
      role
    }
    related {
      reason
      name
      movies {
        slug
      }
    }
  }
}
```

## Keep a list

Any member can do this. `viewer` is `null` for guests.

```graphql
mutation Save {
  setList(slug: "charade", list: WATCHLIST)
}
```

```graphql
query MyWatchlist {
  viewer {
    name
    list(name: WATCHLIST) {
      totalCount
      entries {
        movie {
          title
        }
      }
    }
  }
}
```

Leave out `list` in `setList` to take the movie off its list.

## Change the catalog

Each operation checks one permission of the member's role.

| Permission | Operations |
| --- | --- |
| `EDIT_MOVIES` | `createMovie`, `updateMovie`, `findOpenMovies`, `matchMovies`, `importMovies`, `completeMovie` |
| `PUBLISH_MOVIES` | `publishMovie`, `unpublishMovie`, `publishReadyMovies`, and `updateMovie` or `completeMovie` for a live movie |
| `DELETE_MOVIES` | `deleteMovie` |
| `SEE_MEMBERS` | `members` |
| `MANAGE_MEMBERS` | `setMemberRole`, `suspendMember`, `restoreMember` |
| `MANAGE_ROLES` | `createRole`, `updateRole`, `deleteRole` |

Any of the first three permissions opens `adminMovies` and `adminMovie`. `SEE_MEMBERS` or `MANAGE_ROLES` opens `roles`.

A new movie is a draft. It can wait for its synopsis and poster.

```graphql
mutation AddMovie($movie: MovieInput!) {
  createMovie(movie: $movie) {
    id
  }
}
```

```graphql
mutation Publish($id: ID!) {
  publishMovie(id: $id) {
    id
    status
  }
}
```

## Errors

A refused request has status 200 and an `errors` list. `extensions.code` says why.

| Code | Meaning | What to do |
| --- | --- | --- |
| `BAD_USER_INPUT` | A value is wrong. The message is safe to show. | Fix the value |
| `UNAUTHENTICATED` | Nobody is signed in | Sign in |
| `FORBIDDEN` | The role lacks the permission | Ask an admin |
| Anything else | The API hides the cause, and logs it | Try again later |

## Limits

- A list returns up to 100 items. Use `limit` and `offset` for the rest.
- A request has up to 32 KB. Very deep or large queries are refused before they run.

## Other routes

| Route | Use |
| --- | --- |
| `POST /auth/...` | Sign up, sign in, sign out, and reset a password. See [accounts.md](features/accounts.md). |
| `POST /images` | Upload a WebP or JPEG poster of up to 2 MB. Needs `EDIT_MOVIES`. |
| `GET /images/<name>` | Read an uploaded poster |
| `GET /health` | Answers when the server runs |
