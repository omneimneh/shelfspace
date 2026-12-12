const PAGE_SIZE = 24;
const LAST_PAGE = 40;
/** Whole pages that fit in one request to the API. */
const PAGES_PER_REQUEST = 4;

export function readPage(query: URLSearchParams) {
  const page = Math.trunc(Number(query.get('page'))) || 1;
  return Math.min(Math.max(page, 1), LAST_PAGE);
}

/** A page holds itself and all earlier ones, in steps that the API allows. */
export function offsetsUpTo(page: number) {
  const steps = Math.ceil(page / PAGES_PER_REQUEST);
  return Array.from({ length: steps }, (_, step) => {
    const first = step * PAGES_PER_REQUEST;
    const pages = Math.min(PAGES_PER_REQUEST, page - first);
    return { offset: first * PAGE_SIZE, limit: pages * PAGE_SIZE };
  });
}
