import { listAllMovies } from '../features/catalog/catalog.server.ts';
import { getPopularFilters } from '../features/catalog/popular-filters.server.ts';
import { writeSitemap } from '../features/search-engines/sitemap.ts';
import { legalFacts } from '../features/legal/legal-facts.ts';
import { paths } from '../paths.ts';

/** Lists every page that search engines may show. */
export async function loader() {
  const [movies, { genres, decades }] = await Promise.all([
    listAllMovies(),
    getPopularFilters(),
  ]);
  const body = writeSitemap(process.env.SITE_URL, [
    paths.home,
    paths.movies,
    paths.reel,
    paths.credits,
    ...(legalFacts ? [paths.privacy, paths.terms] : []),
    ...genres.map((genre) => paths.moviesBy({ genre })),
    ...decades.map((decade) => paths.moviesBy({ decade })),
    ...movies.map(({ slug }) => paths.movie(slug)),
  ]);
  return new Response(body, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}
