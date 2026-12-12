/** See https://www.sitemaps.org/protocol.html. It needs full addresses. */
export function writeSitemap(siteUrl: string | undefined, paths: string[]) {
  if (!siteUrl) throw new Error('Set SITE_URL. See .env.example.');
  const entries = paths.map((path) => {
    const url = new URL(path, siteUrl).href.replaceAll('&', '&amp;');
    return `  <url><loc>${url}</loc></url>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Pages that must not show in results are not blocked here. They answer
 * "noindex", and a search engine only sees that when it may open them.
 */
export const writeRobots = (siteUrl: string | undefined) =>
  [
    'User-agent: *',
    'Disallow: /suggestions',
    ...(siteUrl
      ? ['', `Sitemap: ${new URL('/sitemap.xml', siteUrl).href}`]
      : []),
    '',
  ].join('\n');
