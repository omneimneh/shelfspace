# Decision record

Every lasting decision with its reasons, for people who change the app. [DECISIONS.md](../DECISIONS.md) is the short version.

## Architecture & trade-offs

### Movies first, with a shared catalog core
The author knows movies better than books. Shared catalog code stays separate from movie-only fields and rules, so books can be added later.
We do not build book features now, because unused code adds cost without value.

### Equal focus on frontend and backend
The frontend is what users see. The backend carries security and the core setup. Both must meet the same quality bar.

### Server rendering in a separate container
Search engines and link previews need complete HTML. The web app and the API run as two containers, which costs more memory than a static site.

### Dynamic roles
Admins can create roles and choose permissions in the UI. Member, Curator, and Admin are the defaults.
Nobody can grant a permission they do not have, and the last admin cannot be removed. This needs more work and more tests than fixed roles, because a wrong permission change can expose data.

### One shared catalog with personal lists
Curators maintain one catalog, and each user keeps a Watchlist and a Watched list. They can also make lists of their own.
A movie is on one of the two lists at a time, because "watched" means it no longer waits. Rewatching loses its place, which we accept for a simple model.
This avoids duplicate movie records and the extra risk of full multi-tenancy.

### Openly licensed seed data
Seed movies use Wikidata facts (CC0) and real posters from Wikimedia Commons. Generated posters would hurt the look of a catalog app.
The seed mixes three groups, so the catalog has classics, well-known titles, and newer films:

| Group | Poster rights | Evidence |
| --- | --- | --- |
| 1930 or earlier | US copyright expired | Strong, based on age |
| 1931 to 1999, US films only | No copyright notice, or not renewed | Weaker, based on volunteer research |
| 2000 or later | Creative Commons license | Permission confirmed or license reviewed by Commons volunteers |

Each seeded poster stores its source link, license, author, and the reason it is free to use.
The trade-off is that recent blockbusters are missing, because studios rarely license their posters freely.
US public domain status may not apply in every country, so this needs legal review before a worldwide launch.

### Resend for email
Railway blocks SMTP on its cheaper plans, so the app sends email through an HTTP API. The Resend free plan allows 3,000 emails per month and 100 per day, checked on 2026-12-12.
Email requests need rate limits to protect that quota.
An environment variable turns real sending off in development and prints the email locally instead. Production must refuse to start in that mode, because emails contain sign-in links.

### Frontend first
We agree on draft designs, then build the UI, and then define the API and database from what the UI needs.
This avoids unused fields and endpoints. Security rules are still designed on the server, not taken from the UI.

### One repository, two apps
A feature often changes the site and the API together. One repository lets one commit and one review cover both. See [structure.md](structure.md).
pnpm workspaces are enough for this size. We can add Turborepo later if builds become slow.

### Site and admin in one app, with a hard boundary
One app costs less to run and deploy, which matters because we aim for low running costs. The trade-off is that a bad release affects both areas.
The two areas cannot import from each other, and a lint rule enforces this. Moving admin to its own app later means moving one folder.

### Design system in its own package
The site and admin must look like one product. A shared package gives both the same colors, type, and components, so they cannot drift apart.
It also keeps the split above cheap, because a separate admin app could use the same package unchanged.
The trade-off is that a change to a shared component can affect both areas, so each one needs testing in both.

### Tools
| Need | Choice | Reason |
| --- | --- | --- |
| Packages | pnpm 12 | It delays new releases by one day and blocks unapproved install scripts. Both limit supply-chain attacks. |
| Formatting | Prettier | It is the common standard and sorts Tailwind classes. |
| Linting | Biome | typescript-eslint does not support TypeScript 7 yet, checked on 2026-12-12. |
| Styling | Tailwind 4 | Design system colors become shared tokens. |
| Tests | Vitest and Playwright | Fast unit tests, and real browser tests for full flows. The flows run on an in-memory API, so they need no Docker. |
| Component preview | Storybook | It shows and tests each component without running the app. |
| Icons | Lucide | ISC license, a consistent line style, and one file per icon keeps bundles small. |

### Own component library on Ark UI
Shelfspace needs its own look, so a styled library such as MUI would mean fighting its design. We build our own components instead.
Ark UI gives those components their behavior without any styles. It is well tested and widely used, and Chakra UI is built on it.
It handles keyboard use, focus, screen readers, and right-to-left languages, which are hard to get right alone.
Each component has a Storybook story. Stories with interactions run as browser tests, so the design system can be checked without the app.
Storybook needs the TypeScript 6 compiler to read component props, so only the `ui` package installs it next to TypeScript 7.

### Own table instead of TanStack Table
TanStack Table is strong, and it supports data that the server sorts and filters. In that mode, it would mostly repeat what our page addresses already hold.
Our small table turns columns and rows into accessible markup. We would add TanStack Table for column resizing, grouping, or picking rows across pages.

### Motion for thrown rows
Dragging with a mouse needs real momentum, and browsers do not offer it. Motion calculates the glide, has an MIT license, and adds about 2 KB.
Rows still use normal browser scrolling, so touch, trackpads, and the keyboard keep working. Our code handles the drag and the hover effects.
Embla replaces normal scrolling and assumes a 60 Hz screen. Blossom loses momentum on faster screens. Flickity needs a paid or GPL license.

### GraphQL API
The site and admin need different slices of the same movie data. GraphQL lets each page ask for exactly what it shows, in one request.
The trade-off is more setup than REST, and caching needs care because most requests use one address.

### Yoga and Pothos for the API
Pothos builds the API's types from the Prisma schema, so the database and the API cannot drift apart. Yoga is a small server that runs them.
NestJS is better known, but it needs more code, and its build tool does not support TypeScript 7 yet. Apollo Server had released a new major version two days before.
The trade-off is that one person maintains most of Pothos. Leaving it would mean rewriting the type definitions, but not the rules or the database.

### The API stays private
Only the site's server calls the API, so browsers cannot reach it and it needs no CORS rules. This costs one more network step for each page.
The tests run on PGlite, a Postgres inside Node. They stay fast and need no Docker.

### Better Auth for sign-in
Better Auth handles sign-up, email checks, password resets, and sessions, and it works with Prisma 7. Writing these flows ourselves would risk more mistakes.
It had 4 critical and 24 high advisories by 2026-12-12. Most concern add-ons that we leave off, and all are fixed in our version. We must update it quickly when new ones appear.
Supabase Auth needs its own local setup, and its docs advise against cookies that page scripts cannot read. Auth.js sends new projects to Better Auth.
Roles live in our own tables, because Better Auth defines its admin roles in code.
Passwords use Argon2id from Node instead of the library's scrypt settings, which are weaker than OWASP advises. This needs no extra package.

### Images in a private bucket
Uploaded posters live in a private Backblaze B2 bucket, because a container loses its files with each release. Only the API has a key, and the key works for this bucket only.
Images pass through the API and the site. This costs one more step, but the bucket stays closed, and browsers can keep each image forever.
Any store with the S3 API works. aws4fetch signs the requests, has no dependencies, and is far smaller than the AWS SDK.
The browser makes each poster smaller before the upload, so the server needs no image library.

For local work, the author proposed MinIO. Its code is under AGPL and no longer maintained, checked on 2026-12-12. Versity Gateway has an Apache 2.0 license and does the same job.

### Credits and cookies without banners
Creative Commons licenses allow credit in any reasonable way for the medium. A short credit next to each poster links to a full credits page.
We set only needed cookies, so EU rules do not require a banner. YouTube can track visitors, so trailers ask first and remember the answer.
A lawyer should confirm this before launch, and again if we add analytics.

### React Router in framework mode
It gives server rendering, page metadata, and correct status codes, and it fits a separate API. Next.js was the main alternative, but it is heavier to self-host.

### Designed emails
React Email has components that work in old mail apps. The designs are rendered ahead, so the API needs no React at run time.
The emails have no images, so nothing is blocked and nothing tracks the reader.

### Own site server
The stock React Router server logs full addresses, and those hold the secret tokens of email links. Our `server.js` is a few lines on the same Express parts.
It also sends the security headers. Each page gets a content security policy that only runs our own scripts.
Styles stay open in that policy, because components set positions and colors on elements.

### Cinema design
The app looks like a dark movie theater with lit library shelves, so visitors understand at once that it is about movies. See [design-system.md](design-system.md).
Film scenes, particles, and the 3D reel cost more to build and test than a plain grid. Strict motion rules keep them fast.

### Streaming services without logos
Service buttons show names only. Apple requires a written license for its logos, and Netflix licenses its files for press work.
HBO Max shares its brand guide after approval, Amazon limits its logos to partners, and MUBI publishes no permission. Checked on 2026-12-12.
A service can get its icon when its owner allows this use.

### Outside data for a new catalog
A new app has few ratings and reviews, so outside data makes it useful from the first day. We never scrape other sites.

| Data | Source | Terms, checked on 2026-12-12 |
| --- | --- | --- |
| Where to watch | Streaming Availability API, free plan | Commercial use and storage are allowed. It needs a credit link. 1,000 requests per month. |
| Trailers | YouTube embeds | The player must stay uncovered and at least 200 by 200 px. |
| Parental guidance and IMDb rating | Links to IMDb | IMDb sells its rating data, so we only link to it. |

The streaming terms do not license posters or descriptions, so we do not use them. We store results to stay within the request limit.

### Imports from Wikidata
The importer uses the official Wikidata and Wikimedia Commons APIs. Both are open for commercial use, and neither needs a key.
IMDb ids work as search terms only. We never read IMDb pages, because its terms forbid scraping.
People decide on possible duplicates, because two movies can share a title and year. Dracula (1931) has an English and a Spanish version.

### Seed movies
The seed has 306 movies. Their facts come from Wikidata, and their synopses were written for this app.
We took posters that Commons lists as public domain, or that a distributor released under Creative Commons. A few newer labels looked wrong, so we left those movies out.
Most new movies have no streaming services yet, because we do not want to invent more of them.

### Regions near Lebanon
Railway, Supabase, and Backblaze have no region in the Middle East. We use Amsterdam for the app and the images, and Ireland for the database.
Supabase chose Ireland when we asked for Europe. Frankfurt is closer, but moving means a new project, and the gain is small.
The distance between the API and the database matters most, because one page can need several queries.

### Unused uploads
Someone can upload a poster and then leave the form. New uploads wait in their own folder, and the bucket deletes old ones itself.
A daily job that compares the bucket with the database would also work, but it is one more thing to run and watch.

### One database address
Prisma guides often show a pooled address and a direct one. That helps serverless apps, which open many short connections.
Our API runs all the time and keeps few connections, so the session pooler serves both queries and migrations.

### Docker images
The site and the API have one image each, so each can restart and grow alone. Both run as a user that cannot change the app's files.
Packages come straight from the lockfile, so an image gets the same versions that the tests used.
The API image includes the Prisma command, because the same image also applies table changes before a release.

### Prisma 7
Prisma 7 is the newest stable major version, and its GraphQL plugin supports it. The Drizzle plugin depends on a Drizzle release candidate.
The npm `latest` tag for `prisma` points to a version 8 release candidate, so we must pin version 7 for every Prisma package.

### Low-cost hosting
We chose cheaper services that still meet the requirements. Limits were checked on 2026-12-12.

| Need | Choice | Known limits |
| --- | --- | --- |
| Containers | Railway | Usage above the plan's allowance costs extra. Cheaper plans block SMTP. |
| Database | Supabase Postgres, free plan | 500 MB. Pauses after one week without activity. No automatic backups. |
| Files | Backblaze B2 | Storage and downloads above the included amount cost extra. |

In production with real users, we would move to a costlier database plan with backups and no pausing.

### Growth
Search, filters, suggestions, and lists ask the database for one page at a time, with indexes. A trigram index (`pg_trgm`) finds text inside titles and names.

Four parts still read the whole catalog: the home page, the credits page, the reel, and the country filter. They suit a few thousand movies.
Home and credits fail above about 10,100 movies, because the API refuses larger offsets.

The plan for a larger catalog:
- Load only the movies that each shelf on the home page shows.
- Split the credits into pages.
- Pick the movies of the reel by an indexed random number.
- Stop counting exactly.

We do not build this now, because the catalog has a few hundred movies.

## AI suggestions that changed

- **Claude Code:** drafted the agent rules and skills from the author's written guidelines, and researched hosting limits and data licenses.
- **Rejected suggestion:** the AI recommended books because it expected easier data licensing. The author chose movies because of better domain knowledge.
- **Wrong answer:** the AI said an agreement with TMDB would allow official posters. The author questioned it. TMDB does not claim to own the images, so its permission may not cover the studio's rights.
- **Rejected suggestion:** the AI proposed posters drawn by code. The author rejected this because real posters matter in a catalog app.
- **Changed suggestion:** the AI first recommended Drizzle. It switched to Prisma after the author asked about GraphQL support.
- **Rejected designs:** the author rejected the first three AI design drafts. They looked too classic, did not catch the eye, and left out the movie page and the admin screens.
- **Rejected designs:** the author also rejected the second round. It was striking, but it looked like an art gallery and not like a movie site.
- **Missed feature:** the AI left trailers out of the movie page. The author caught this and called it very important.
- **Corrected structure:** the AI proposed UI components inside the web app. The author asked for a separate package and a clear boundary between the site and admin.
- **Changed layout:** the AI put image credits as plain text at the end of the page. The author asked for credits near the images, so they now sit by each poster and link to a credits page.
- **Changed sections:** the AI drafted home sections for one director and for this century. The author asked for genres and movie age instead, which work for any catalog.
- **Reorganized code:** the AI kept all components in one flat folder. The author asked for folders by group, which makes the library easier to browse.
- **Neutral component names:** the AI gave basic components themed names, such as a "theater" dialog. The author asked for neutral ones, so the parts stay reusable.
- **Rejected quality:** the first drag gesture from the AI had no momentum and froze hover effects. The author asked for library research and then chose Motion.
- **Changed feature:** the AI showed movie age as buttons for each decade, and then as a dial for one year. The author asked for a time machine that selects a range of years.
- **Simplified suggestion:** the AI proposed writing our own parental guidance. The author asked for a link to existing guidance instead, which needs no upkeep.
- **Rejected component:** the AI used the browser's select, although the author had chosen Ark UI. The author said it did not look good, so the AI rebuilt it on Ark UI.
- **Rejected background:** the AI put a movie photo behind the sign-in form. The author asked for a procedural film animation and a list of member benefits.
- **Wrong answer:** the AI said NestJS does not work with TypeScript 7. The author doubted it. Only the NestJS build tool fails, and there are workarounds.
- **Simplified suggestion:** the AI drafted an "Archived" status for movies. The author saw that a draft already does the same, so we left it out.
- **Caught early:** the author warned about rate limits. The first bulk import did hit one, so the importer now names itself and waits between requests.
