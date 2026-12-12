# Decisions

The short version. The full record, with rejected options and sources, is in [docs/decisions.md](docs/decisions.md).

## Architecture & trade-offs

### Key decisions

- **A site and a private API.** React Router renders pages on the server, so search engines and link previews get full HTML. Only the site's server can reach the GraphQL API. That closes it to the public, but adds one network step to each page.
- **GraphQL with Yoga and Pothos.** The site and admin need different slices of the same data, and each page asks for exactly what it shows. The types come from the Prisma schema, so the two cannot drift apart. The cost is more setup than REST, and one person maintains most of Pothos.
- **Permissions, not fixed roles.** Admins create roles in the UI. The API checks each permission, nobody can grant one they lack, and the last admin cannot be removed. This took more work and tests than an `isAdmin` flag.
- **One shared catalog, private lists.** Curators keep one catalog. Each member has a Watchlist, a Watched list, and lists of their own. Only they can reach them. A movie is on the Watchlist or on Watched, never both, so rewatching loses its place.
- **Movies first, books possible.** Shared facts live in `CatalogItem`, and movie facts in `Movie`. We built nothing for books yet.
- **Site and admin in one app, with a hard boundary.** One app is cheaper to run. A lint rule stops imports between the two areas, so admin can move out later. Until then, a bad release affects both.
- **Our own design system on Ark UI.** Ark UI handles focus, keyboard, and screen readers, and we own the look. A styled library would have been faster to start, but we would have fought its design.
- **Only licensed content.** Facts come from Wikidata (CC0), and posters are public domain or openly licensed. Each image keeps its author, license, and source. The price is that recent blockbusters are missing.

### Shortcuts, and why

- **Streaming services are sample data.** Only the first movies have them, and the site says so. The importer for real data did not fit the deadline.
- **The home page loads the whole catalog.** This makes its filters instant and suits hundreds of movies, not thousands.
- **One copy of each service.** A short cache lives in the memory of the site, so a second copy would keep its own.
- **The database plan has no automatic backups.** It is enough for a demo.
- **Screen readers are untested.** We tested the keyboard, focus, and reduced motion, but not with real assistive software.

### What production would do differently

- Pay for a database with backups, and practice a restore.
- Add error tracking, uptime alerts, and a pipeline that runs `pnpm check` before each release.
- Release to a test environment first. Today `main` goes straight to the live site.
- Filter home shelves in the API, and put images behind a CDN.
- Let a lawyer review poster rights by country, the privacy text, and the terms.

## AI usage

**Tool and purpose:** the author used Claude Code for research, design drafts, code, tests, docs, and deployment steps. The author set the rules in [AGENTS.md](AGENTS.md), chose the stack and features, reviewed each design, and approved each push.

### Where the AI was wrong

- It said an agreement with TMDB would allow official posters. The author questioned it. TMDB does not claim to own the images, so its permission may not cover the studio's rights.
- It said NestJS does not work with TypeScript 7. The author doubted it, and only the NestJS build tool fails.
- Its first bulk import ran into Wikimedia's rate limit. The importer now names itself and waits between requests.
- Its first plan for unused uploads left deleted posters reachable. Its own test showed this, and it rewrote the design.
- Forms worked locally but failed on an HTTPS host. The AI found this only when it copied the production setup.

### What the author rejected or changed

- **Two rounds of designs.** The first looked too classic. The second looked like an art gallery, not a movie site.
- **Posters drawn by code.** Real posters matter in a catalog.
- **Books.** The AI recommended them for easier licensing. The author knows movies better.
- **The first drag gesture.** It had no momentum and froze hover effects. The author asked for research, and then chose Motion.
- **A browser select.** The author had chosen Ark UI, so the AI rebuilt it.
- **An "Archived" status.** The author saw that a draft already does the same.
- **Missing trailers.** The AI left them off the movie page. The author called them very important.
- **UI components inside the web app.** The author asked for a separate package with neutral names.
