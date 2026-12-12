# Movies in admin

Editors add, change, publish, and delete movies. A draft can wait for its poster or synopsis, and visitors never see it.

## Code map
- `apps/api/src/features/movies/admin-movies.ts`, `movie-changes.ts`: the queries and changes
- `apps/api/src/features/movies/movie-input.ts`: the checks on every value
- `apps/api/src/features/images/`: uploads, and the image store
- `apps/api/src/features/catalog/licenses.ts`: the licenses that a poster may have
- `apps/web/app/admin/features/movies/`: the list, the form, and their calls to the API
- `apps/web/app/image.ts`: passes images from the API to browsers

## How it works
1. The list searches titles, directors, and cast. It also filters by genre, decade, and what a movie lacks. Every choice stays in the address.
2. The browser makes a picked poster smaller, saves it as WebP or JPEG, and finds its glow color.
3. The site sends the file to `POST /images` on the API, and then sends the movie with the new image's name.
4. If the movie has a mistake, the form keeps the stored image, so nobody must pick it again.
5. Images live in a private bucket. Browsers get them from `/images/<name>` on the site, and may keep them forever.
6. The form shows the basics first. People, details, and the license are in sections that say what they hold. A section opens when something in it is wrong.

## Rules
- A movie needs a synopsis and a poster before it can go live, and it must keep both while it is live.
- Changing a live movie needs the permissions to edit and to publish, because visitors see the change at once.
- A poster needs a license from the list, its name, and a link to its source. Licenses that ask for credit also need the author.
- The API reads the type and size from the bytes of an image, not from its name. It takes WebP and JPEG up to 2 MB and 4096 pixels.
- The address of a movie never changes, so links to it keep working.
- Two movies cannot have one IMDb page.
- Deleting a movie or replacing its poster also deletes the uploaded file.
- A new image waits in `pending/`. Saving the movie copies it to `saved/`, and a rule of the bucket deletes the rest after a day or two.

## Storage
`pnpm db:start` runs a local image store. Production uses a private Backblaze B2 bucket with the same code.
The local store has no such rule, so old uploads stay there. The bucket needs no CORS rules, because only the API talks to it. Its key works for this bucket only.

## Test
`pnpm --filter @shelfspace/api test movies images`
`pnpm --filter @shelfspace/web test admin`
