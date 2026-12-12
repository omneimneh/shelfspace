import { Button } from '@shelfspace/ui/button';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useNavigation } from 'react-router';

/** Pages that load alone before one waits, so people can reach the footer. */
const PAGES_IN_A_ROW = 5;

export type MoreMoviesProps = {
  /** The address of this list with the next page on it. */
  to: string;
  nextPage: number;
  shown: number;
  count: number;
};

/** Loads the next movies just before the visitor reaches the end. */
export function MoreMovies({ to, nextPage, shown, count }: MoreMoviesProps) {
  const area = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isLoading = useNavigation().state !== 'idle';
  const isAutomatic = nextPage % PAGES_IN_A_ROW !== 0;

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

  return (
    <div
      ref={area}
      className="flex flex-col items-center gap-4 gutter pt-4 text-center"
    >
      <p aria-live="polite" className="text-[15px] text-muted">
        Showing {shown} of {count} movies
      </p>
      <Button asChild variant="secondary">
        <Link to={to} replace preventScrollReset>
          Show more movies
        </Link>
      </Button>
    </div>
  );
}
