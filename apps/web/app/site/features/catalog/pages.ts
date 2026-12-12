const PAGE_SIZE = 24;
const LAST_PAGE = 40;

export function readPage(query: URLSearchParams) {
  const page = Math.trunc(Number(query.get('page'))) || 1;
  return Math.min(Math.max(page, 1), LAST_PAGE);
}

/** A page holds itself and all earlier ones, in steps that the API allows. */
export function offsetsUpTo(page: number) {
  return Array.from({ length: page }, (_, index) => ({
    offset: index * PAGE_SIZE,
    limit: PAGE_SIZE,
  }));
}
