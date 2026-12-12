/**
 * Every address on the site. A path names a page, and a query only filters it.
 * Both use lowercase words with hyphens, so they need no escaping.
 */
export const paths = {
  home: '/',
  movies: '/movies',
  reel: '/reel',
  lists: '/lists',
  credits: '/credits',
  privacy: '/privacy',
  terms: '/terms',
  admin: '/admin',
  movie: (slug: string) => `/movies/${slug}`,
  moviesBy: (filter: {
    genre?: string | undefined;
    decade?: string | undefined;
    service?: string | undefined;
  }) =>
    `/movies?${new URLSearchParams(
      Object.entries(filter).flatMap(([name, value]) =>
        value ? [[name, toSlug(value)]] : [],
      ),
    )}`,
  search: (words: string) => `/movies?${new URLSearchParams({ q: words })}`,
  signIn: (next: string) => `/sign-in?${new URLSearchParams({ next })}`,
  credit: (slug: string) => `/credits#${slug}`,
};

export function toSlug(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
