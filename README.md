# Shelfspace

A movie library for people who cannot pick what to watch.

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

`pnpm check` runs the format, lint, type, and test checks. The tests do not need Docker.

## Read more

- [DECISIONS.md](DECISIONS.md): why the app is built this way
- [docs/structure.md](docs/structure.md): where everything is
- [docs/deployment.md](docs/deployment.md): how to put it online
- [docs/features/](docs/features/): how each feature works
