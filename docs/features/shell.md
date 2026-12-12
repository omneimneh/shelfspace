# Loading, previews, and search engines

What every page of the site shares: the loading line, skeletons, link previews, and the sitemap.

## Code map
- `apps/web/app/site/features/shell/page-content.tsx`: the loading line, and the skeleton of a slow page
- `apps/web/app/site/features/shell/page-skeleton.tsx`: the shape of each page
- `apps/web/app/site/page-meta.ts`: titles, descriptions, and previews
- `apps/web/app/site/features/search-engines/`: the sitemap and `robots.txt`
- `apps/web/limit-body.js`: refuses large forms

## How it works
1. A new page gets 250 ms before its skeleton shows, so quick pages never flash.
2. New filters and forms keep the page, and only show the loading line.
3. Pages without their own picture share `public/share.jpg`. Its design is the "Share image" story.
4. The layout loader sends the public address, because previews need full URLs.

## Rules
- Use `pageMeta` on every public page. Set `isPrivate` for pages that belong to one person.
- Do not block private pages in `robots.txt`. They answer `noindex`, and search engines must open them to see it.
- Use the `url` of a loader, not `request.url`. The second one can end in `.data`.
- React Router drops headers of a loader unless the page exports `headers`. Data is `private, no-cache` without them.

## Test
`pnpm --filter @shelfspace/web test page-meta sitemap`, and `pnpm journeys`
