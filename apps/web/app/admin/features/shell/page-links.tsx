import { Button } from '@shelfspace/ui/button';
import { Link, useSearchParams } from 'react-router';

export type PageLinksProps = { page: number; pageCount: number };

/** Moves through a long list, and keeps the other choices in the address. */
export function PageLinks({ page, pageCount }: PageLinksProps) {
  const [query] = useSearchParams();
  if (pageCount === 1) return null;
  const to = (target: number) => {
    const next = new URLSearchParams(query);
    next.set('page', String(target));
    return `?${next}`;
  };
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center gap-4">
      {page > 1 ? (
        <Button variant="secondary" size="small" asChild>
          <Link to={to(page - 1)}>Previous</Link>
        </Button>
      ) : null}
      <span>
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Button variant="secondary" size="small" asChild>
          <Link to={to(page + 1)}>Next</Link>
        </Button>
      ) : null}
    </nav>
  );
}
