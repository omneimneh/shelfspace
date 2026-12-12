import { expect, test } from 'vitest';
import { writeRobots, writeSitemap } from './sitemap.ts';

test('lists full addresses that are safe in XML', () => {
  expect(
    writeSitemap('https://example.com', ['/', '/movies?a=1&b=2']),
  ).toContain('<url><loc>https://example.com/movies?a=1&amp;b=2</loc></url>');
});

test('tells search engines where the sitemap is', () => {
  expect(writeRobots('https://example.com')).toContain(
    'Sitemap: https://example.com/sitemap.xml',
  );
});
