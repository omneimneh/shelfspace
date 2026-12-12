/**
 * Every address on the site. A path names a page, and a query only filters it.
 * Both use lowercase words with hyphens, so they need no escaping.
 */
export const paths = {
  home: '/',
  movies: '/movies',
  reel: '/reel',
  /** Another set of movies. Each number always gives the same ones. */
  reelMix: (mix: number) => `/reel?mix=${mix}`,
  lists: '/lists',
  watched: '/lists?show=watched',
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
  suggestions: (words: string) =>
    `/suggestions?${new URLSearchParams({ q: words })}`,
  search: (words: string) => `/movies?${new URLSearchParams({ q: words })}`,
  /** Pass the page to open after signing in. */
  signIn: (next?: string) =>
    next ? `/sign-in?${new URLSearchParams({ next })}` : '/sign-in',
  /** Explains what just worked, so the visitor can sign in. */
  signInAfter: (done: 'email' | 'password') =>
    `/sign-in?${new URLSearchParams({ done })}`,
  signUp: '/sign-up',
  signOut: '/sign-out',
  forgotPassword: '/forgot-password',
  list: (isWatched: boolean, page: number) =>
    `/lists?${new URLSearchParams({
      ...(isWatched ? { show: 'watched' } : {}),
      page: String(page),
    })}`,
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
