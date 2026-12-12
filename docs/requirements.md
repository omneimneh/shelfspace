# Requirements

Build a movie library web app with a frontend and a backend, using modern tools.
Records include titles, covers, directors, genres, and other useful fields.

The original brief allows books or movies. We chose movies.

The code must be production quality, readable, and something we would use in a real application.
AI tools are allowed. The author owns all submitted code and must be able to explain and defend any part of it.

## Required

- [ ] React frontend
- [ ] Modern API using Node
- [ ] TypeScript
- [ ] Dockerized setup
- [ ] User authentication
- [ ] User roles
- [ ] Search
- [ ] Filtering
- [ ] Seeding with at least 200 records
- [ ] Forms to create, update, and delete records
- [ ] Responsive design
- [ ] Tests
- [ ] `README.md` with clear setup and run steps, and notes on how the app was built
- [ ] `DECISIONS.md`, short, with two sections (reviewed as closely as the code):
  - Architecture & trade-offs: key decisions, what production would do differently, and shortcuts with reasons
  - AI usage: tools and purpose, and where AI was wrong or its output was rejected or rewritten, and why

## Suggested

Not all of these are expected. The user chooses which to build.

- [ ] Deployment, for example on Vercel, AWS, or Render
- [ ] Animation and creative UI polish
- [ ] Accessibility
- [ ] Infinite scroll
- [ ] API documentation

## Submission

The submission email must say whether the focus was the frontend or the backend, and explain why.
The answer is both: the frontend is what users see, and the backend carries security and the core setup.

## Confirmed scope

- Movies come first. The shared catalog design must let us add books later as a separate feature.
- All users share one catalog.
- Every user has two default lists: Watchlist and Watched.
- Optional: users can create their own custom lists.
- Personal lists are private by default. Sharing may come later.
- Sign-in uses email and password, with Better Auth. Google sign-in is added only if time allows.
- Seed posters must be real posters that are in the public domain or openly licensed. Do not use generated posters.
- The seed must mix classics, well-known titles, and films from 2000 or later.
- The app sends email through Resend. An environment variable turns real sending off for local work, and the email content is then shown locally.
- Newer posters show a small credit line with the author, license, and source.
- The client who runs the app must hold the licenses for movies and posters added later.
- The default roles are Member, Curator, and Admin. Curators manage the catalog, and admins manage users.
- Roles are dynamic. Admins can create roles and choose their permissions in the UI.
- Nobody can grant a permission they do not have. The last admin cannot be removed.
- The Member role has no permissions, and the Admin role has all of them. Neither can change.
- Pages are server-rendered to support SEO.
- Keep hosting costs low. Prefer cheaper services that still meet the requirements.
- Movie pages embed the trailer from YouTube. The player loads only after the visitor presses play. We only embed official trailers.
- Movie pages link to the IMDb parents guide. We do not copy or write parental guidance ourselves.
- Movie pages show cast, crew, an overview, and movies to watch next.
- The browse page filters by genre, decade, and service, and searches titles, directors, and cast.
- Movie pages show where to watch, by country, with data from the Streaming Availability API.
- A 3D reel of posters helps people who cannot decide what to watch.
- Admins can import movies, review possible duplicates, and publish or unpublish them. Imports start as drafts.
- Admins can add a movie by hand, with a poster. It is a draft until someone publishes it.
- The site runs at shelfspace.omneimneh.com, on the author's Cloudflare domain. Its email comes from the same subdomain.
- Rotten Tomatoes and Metacritic scores stay hidden behind an off switch until their owners give permission.
- The API uses GraphQL, with Yoga as its server and Pothos for its types.
- Posters with a Creative Commons license show a short credit next to the poster. It links to the image credits page, which lists every image with its author, source, license, and changes.
- The site sets only needed cookies, so it shows no cookie banner. YouTube trailers ask for consent before they load. A footer button reopens the cookie choices.
- The home page opens with a featured movie that covers the whole screen.
- The home page groups movies by streaming service and genre. A time machine finds movies from a range of release years, 10 years by default.
- Streaming services show a logo only when the owner allows it. Today none do, so buttons show names.
- Only users who can open admin see the admin link. Guests who open My lists go to sign in first.
- The app must be useful while it has few users. Outside data fills gaps, and empty sections stay hidden or invite an action.

## Open questions

- Can members write public reviews, or only rate movies?
- Privacy and terms pages need the legal owner, contact address, and governing law.
