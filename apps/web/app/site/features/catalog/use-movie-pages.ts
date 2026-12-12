import { useCallback, useState } from 'react';
import type { MoviePage } from './pages.ts';
import { addPage, removeMovie } from './shown-movies.ts';

/** Collects the pages that the loader sends one by one while someone scrolls. */
export function useMoviePages(page: MoviePage) {
  const [latest, setLatest] = useState(page);
  const [shown, setShown] = useState(() => addPage(null, page));
  if (page !== latest) {
    setLatest(page);
    setShown(addPage(shown, page));
  }
  /** For a movie that left the list. It can be on a page that does not reload. */
  const remove = useCallback(
    (slug: string) => setShown((now) => removeMovie(now, slug)),
    [],
  );
  return { ...shown, remove };
}
