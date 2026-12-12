---
name: build-frontend
description: Standards for React UI, responsive design, accessibility, performance, and SEO. Use when creating or changing a page, component, form, layout, style, route, metadata, robots.txt, or sitemap.
---

# Build the frontend

Read [docs/design-system.md](../../../docs/design-system.md) before you design or style anything.
Confirm unclear page names, user flows, and new visual ideas with the user first.

## React

- Keep state close to where it is used. Do not store values that can be derived.
- Keep server data in a data-fetching layer, not in copied local state.
- Use effects only to sync with external systems.
- Keep data access, business rules, and presentation separate.
- Put shareable search, filter, and page state in the URL.
- Handle loading, empty, error, and no-permission states.

## Responsive and accessible

- Design mobile first. Check widths of 320, 768, and 1280 pixels, and check for horizontal scrolling.
- Target WCAG 2.2 AA.
- Use semantic HTML, visible focus, labels, and full keyboard support.
- Connect form errors to their fields. Keep user input after a failed submit.
- Respect `prefers-reduced-motion`. Never use color alone to show meaning.

## Performance

- Aim for good Core Web Vitals: LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1.
- Split code by route and import only what is used. Check the bundle size after adding a package.
- Give images fixed dimensions, modern formats, and correct sizes. Lazy-load images below the fold.
- Paginate or virtualize long lists. Debounce search and cancel outdated requests.
- Measure before you add memoization.

## SEO and sharing

Every frontend service needs:

- a unique title, description, and canonical URL for each public page
- Open Graph and social card metadata, with an image
- `robots.txt`, and a sitemap of public pages
- correct HTTP status codes, including a real 404
- structured data where it fits, such as schema.org `Book` or `Movie`

Mark private pages as `noindex`. `robots.txt` is public and is not access control, so never list secret paths there.

Check that crawlers and link previews receive the metadata without running JavaScript. This affects the rendering choice, so raise it with the user.

## Before you finish

Run the app and check the page in a browser by mouse and keyboard. Look for console errors, then test behavior as a user would see it.
