# Requirements

1. [Initial requirements](#initial-requirements): the task as we received it. Never edit this section.
2. [Added requirements](#added-requirements): everything the user decided since. New requirements go there.

Before submitting, compare the app with every point of the initial requirements.

## Initial requirements

<!-- Do not edit: this is the original text of the task, word for word. -->

> ### The Task
>
> Showcase your skills by creating a book or movie library web application that’s composed of a front and back end built using modern tools. Include titles, covers, authors/directors, genres, and anything else you see fit.
>
> Go as deep with the front end and back end as you desire. In your submission email, please let us know whether you focused more on the frontend or backend, and explain why.
>
> At Aboard, we value code quality and readability along with functional code. The code submitted should be production quality and something you would use in a real application.
>
> You may use any AI tools you like. But you own everything you submit, so be ready to explain and defend any part of it.
>
> ### Required Features
>
> - A well-documented README file with clear instructions on how to set up and run your project, along with any notes on how you built the application.
> - Use of React as a front end framework.
> - Modern API using Node.
> - TypeScript
> - Dockerized setup.
> - User authentication.
> - Take user roles into consideration.
> - Search.
> - Filtering.
> - Seeding (at least 200 records).
> - Forms for creating, updating, and deleting records
> - Responsive design.
> - Tests.
> - A short DECISIONS.md markdown file with two sections. We read this as closely as we read the code:
>   - Architecture & trade-offs — the key decisions you made, what you'd do differently in production, and what shortcuts you took and why.
>   - AI usage — which tools you used and for what, and where AI got something wrong or produced something you rejected or rewrote, and why.
>
> We don’t expect you to complete every suggested feature below.
>
> ### Suggested Features
>
> - Deployment (e.g. Vercel, AWS, Render).
> - Animation & Creative UI polish.
> - Accessibility.
> - Infinite scroll.
> - API documentation.

<!-- End of the original text. -->

## Added requirements

The user decided these. They add to the initial requirements, and never replace them.

### Confirmed scope

- The submission email says the focus was both. The frontend is what users see, and the backend carries security and the core setup.
- Movies come first. The shared catalog design must let us add books later as a separate feature.
- All users share one catalog.
- Every user has two default lists: Watchlist and Watched.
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
- Emails have a designed layout in the look of the site, built with React Email, not only plain text. Build this after the core features.
- The search field suggests movies while someone types, with their poster, title, and year.
- Browse and the admin movie list have advanced filters.
- The hero text sits higher, so its buttons are not at the very bottom of the screen.
- The reel shows its title soon after it slows down. Nobody waits for the last bit of motion.
- Members can create their own lists, next to Watchlist and Watched.
- The admin movie form shows fewer fields at once.
- Movie pages without a film frame have a calm film backdrop instead of empty space.
- Every public page has a description and a share image. Admin pages stay out of search engines.
- Pages show skeletons or a progress line while they load.

### Open questions

- Can members write public reviews, or only rate movies?
- The privacy and terms texts are ready, but need the legal owner, contact details, and governing law.
