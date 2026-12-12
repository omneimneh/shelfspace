import { Button } from '@shelfspace/ui/button';
import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import { toPage } from './pages.ts';
import type { ShownMovies } from './shown-movies.ts';

export type PreviousMoviesProps = {
  shown: ShownMovies;
  /** The grid, with one list item for each movie. */
  children: ReactNode;
};

/** Offers the page before the first one. The movies on screen stay in place. */
export function PreviousMovies({ shown, children }: PreviousMoviesProps) {
  const { list, first, movies } = shown;
  const area = useRef<HTMLDivElement>(null);
  const kept = useRef<{ slug: string; top: number } | null>(null);

  const topOf = (index: number) => {
    const item = area.current?.querySelector('ul')?.children[index];
    return item ? item.getBoundingClientRect().top + scrollY : null;
  };

  const keepPlace = () => {
    const slug = movies[0]?.slug;
    const top = topOf(0);
    kept.current = slug && top !== null ? { slug, top } : null;
  };

  // It runs before the browser paints, so nobody sees the movies move.
  useLayoutEffect(() => {
    if (!kept.current) return;
    const { slug, top } = kept.current;
    const index = movies.findIndex((movie) => movie.slug === slug);
    const now = topOf(index);
    if (index < 1 || now === null) return;
    kept.current = null;
    scrollBy({ top: now - top, behavior: 'instant' });
    // At page 1 the link is gone, and the keyboard needs a new place.
    if (document.activeElement === document.body)
      area.current?.focus({ preventScroll: true });
  });

  return (
    // The browser would also correct the scroll position, and move twice.
    <div
      ref={area}
      tabIndex={-1}
      className="outline-none [overflow-anchor:none]"
    >
      {first > 1 ? (
        <div className="flex justify-center gutter pt-6">
          <Button asChild variant="secondary">
            <Link
              to={toPage(list, first - 1)}
              replace
              preventScrollReset
              onClick={keepPlace}
            >
              Show previous movies
            </Link>
          </Button>
        </div>
      ) : null}
      {children}
    </div>
  );
}
