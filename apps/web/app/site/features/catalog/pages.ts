import { redirect } from 'react-router';
import type { Movie } from './movie.ts';

/** Keep it a multiple of every column count in `ShelfGrid`. */
export const PAGE_SIZE = 24;
/** The API refuses to skip more movies than this. */
const LAST_OFFSET = 10_000;
const LAST_PAGE = Math.floor(LAST_OFFSET / PAGE_SIZE) + 1;

/** One page of a list, and where it belongs. */
export type MoviePage = {
  /** The address of the list, without a page. Another list has another one. */
  list: string;
  page: number;
  lastPage: number;
  /** How many movies are on all pages. */
  count: number;
  movies: Movie[];
};

type Part = { limit: number; offset: number };

/**
 * Loads only the page in the address. A page that is too high becomes the last one.
 * Pass the `url` of the loader. `request.url` can hold details of React Router.
 */
export async function loadPage(
  { pathname, searchParams }: URL,
  load: (part: Part) => Promise<{ movies: Movie[]; count: number }>,
): Promise<MoviePage> {
  const page = readPage(searchParams);
  const { movies, count } = await load({
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const filters = new URLSearchParams(searchParams);
  filters.delete('page');
  const list = `${pathname}?${filters}`;
  const lastPage = Math.max(
    1,
    Math.min(Math.ceil(count / PAGE_SIZE), LAST_PAGE),
  );
  if (page > lastPage) throw redirect(toPage(list, lastPage));
  return { list, page, lastPage, count, movies };
}

function readPage(query: URLSearchParams) {
  const page = Math.trunc(Number(query.get('page'))) || 1;
  return Math.min(Math.max(page, 1), LAST_PAGE);
}

/** The address of one page of a list. */
export function toPage(list: string, page: number) {
  return `${list}${list.endsWith('?') ? '' : '&'}page=${page}`;
}
