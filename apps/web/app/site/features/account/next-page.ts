import { paths } from '../../paths.ts';

/** Where to go after signing in. A link to another site becomes the home page. */
export function readNextPage(next: string | null) {
  if (!next?.startsWith('/')) return paths.home;
  const here = 'http://shelfspace.invalid';
  const url = URL.parse(next, here);
  if (url?.origin !== here) return paths.home;
  const page = url.pathname + url.search + url.hash;
  // A path such as "//evil.example" would leave the site.
  return page.startsWith('//') ? paths.home : page;
}
