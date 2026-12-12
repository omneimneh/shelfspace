import { expect, test } from 'vitest';
import { pageMeta } from './page-meta.ts';

const page = {
  title: 'Credits',
  description: 'Who made it.',
  path: '/credits',
};
const matches = [
  undefined,
  { loaderData: { siteUrl: 'https://example.com' } },
  { loaderData: null },
];

test('gives every page a preview with full addresses', () => {
  const tags = pageMeta(matches, page);
  expect(tags).toContainEqual({ title: 'Credits | Shelfspace' });
  expect(tags).toContainEqual({
    tagName: 'link',
    rel: 'canonical',
    href: 'https://example.com/credits',
  });
  expect(tags).toContainEqual({
    property: 'og:image',
    content: 'https://example.com/share.jpg',
  });
});

test('shows a poster in the small card', () => {
  const image = { src: '/a.webp', width: 440, height: 660, alt: 'Poster' };
  expect(pageMeta(matches, { ...page, image })).toContainEqual({
    name: 'twitter:card',
    content: 'summary',
  });
});

test('keeps private pages out of search engines', () => {
  const tags = pageMeta(matches, { ...page, isPrivate: true });
  expect(tags).toContainEqual({ name: 'robots', content: 'noindex' });
  expect(JSON.stringify(tags)).not.toContain('canonical');
});

test('leaves out full addresses when the site address is missing', () => {
  expect(JSON.stringify(pageMeta([], page))).not.toContain('og:image');
});
