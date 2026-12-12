# Shelfspace

A movie library for people who cannot pick what to watch.
See it at https://shelfspace.omneimneh.com.

- **Visitors** search, filter, and browse 306 movies, or throw a 3D reel of posters and watch what it stops on.
- **Members** keep a private Watchlist, a list of what they have watched, and lists of their own.
- **Curators** add, edit, publish, and import movies. **Admins** also manage members, and create roles with their own permissions.

## Run it locally

You need Node 26, pnpm 12, and Docker.

1. Copy `.env.example` to `.env`. Pick a database password, and write it in both lines that need it. Set `AUTH_SECRET` and `IMAGE_BUCKET_KEY` as the file explains.
2. Run `pnpm install`.
3. Run `pnpm db:start` to start Postgres and an image store in Docker.
4. Run `pnpm db:migrate`, and then `pnpm db:seed` to add the movies.
5. Run `pnpm dev`, and open http://localhost:5173.

To become an admin, sign up and run `pnpm make-admin <your email>`. Emails appear in the `pnpm dev` output instead of being sent.

The GraphQL API runs at http://localhost:4000/graphql. Open it in a browser to try queries.

## Run everything in Docker

This needs only Docker and the `.env` file from step 1. It builds the app as production does, and adds the movies.

1. Run `docker compose --profile app up --build --wait`, and open http://localhost:3000.
2. Run `docker compose logs api` to read the emails that the app would send.
3. Run `docker compose exec api npm run make-admin <your email>` to become an admin.

## Check it

The tests do not need Docker. Before the first one, run `pnpm --filter @shelfspace/ui exec playwright install chromium`.

| Command | What it checks |
| --- | --- |
| `pnpm check` | Format, lint, types, and all tests |
| `pnpm test` | Unit, API, and component tests |
| `pnpm emails` | Render the email designs for the API |
| `pnpm journeys` | Visits the built site as a visitor, member, and admin |
| `pnpm scan` | Known vulnerabilities in packages |
| `pnpm storybook` | Shows each UI component at port 6006 |

## How it was built

The stack is TypeScript everywhere. React Router 8 renders the pages, and Tailwind and Ark UI build the interface.
The API uses Yoga, Pothos, Prisma, and Postgres. Better Auth handles sign-in.

```
Browser ──> Site (React Router) ──> API (GraphQL) ──> Postgres
                                        └──────────> Image bucket
```

1. **Rules first.** [AGENTS.md](AGENTS.md) and its skills set the standards for code, security, licenses, and docs. The original brief is kept in [docs/requirements.md](docs/requirements.md).
2. **Design next.** Three rounds of drafts led to a dark movie theater with lit shelves. The UI came before the API, so the API has only what pages need.
3. **One feature at a time.** Each has its code, tests, and a short doc together, and the same name on the site and in the API.
4. **Licensed content only.** Movie facts come from Wikidata, and posters from Wikimedia Commons. The site credits each image.
5. **The same images everywhere.** The Docker images that run locally also run in production.

AI wrote much of the code under the author's direction. [DECISIONS.md](DECISIONS.md) says where it helped and where it was wrong.

## Read more

- [DECISIONS.md](DECISIONS.md): why the app is built this way
- [docs/api-guide.md](docs/api-guide.md): how to use the GraphQL API
- [docs/structure.md](docs/structure.md): where everything is
- [docs/deployment.md](docs/deployment.md): how to put it online
- [docs/features/](docs/features/): how each feature works
