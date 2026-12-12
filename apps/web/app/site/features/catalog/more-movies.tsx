import { Button } from '@shelfspace/ui/button';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useNavigation } from 'react-router';
import { toPage } from './pages.ts';
import { describeShown, type ShownMovies } from './shown-movies.ts';

/** Pages that load alone before one waits, so people can reach the footer. */
const PAGES_IN_A_ROW = 5;

export type MoreMoviesProps = {
  shown: ShownMovies;
  lastPage: number;
  count: number;
};

/** Loads the next page just before the visitor reaches the end. */
export function MoreMovies({ shown, lastPage, count }: MoreMoviesProps) {
  const { list, first, last, movies } = shown;
  const area = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isLoading = useNavigation().state !== 'idle';
  const nextPage = last + 1;
  const hasMore = last < lastPage;
  const isAutomatic = hasMore && (nextPage - first + 1) % PAGES_IN_A_ROW !== 0;
  const to = toPage(list, nextPage);

  useEffect(() => {
    if (!area.current || !isAutomatic || isLoading) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting)
          navigate(to, { replace: true, preventScrollReset: true });
      },
      // The large top margin also catches a jump straight to the footer.
      { rootMargin: '100000px 0px 600px' },
    );
    observer.observe(area.current);
    return () => observer.disconnect();
  }, [to, isAutomatic, isLoading, navigate]);

  if (!hasMore && first === 1) return null;
  return (
    <div
      ref={area}
      className="flex flex-col items-center gap-4 gutter pt-4 text-center"
    >
      <p aria-live="polite" className="text-[15px] text-muted">
        {describeShown(first, movies.length, count)}
      </p>
      {hasMore ? (
        <Button asChild variant="secondary">
          <Link to={to} replace preventScrollReset>
            Show more movies
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
