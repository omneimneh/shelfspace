import { writeRobots } from '../features/search-engines/sitemap.ts';

export const loader = () =>
  new Response(writeRobots(process.env.SITE_URL), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
