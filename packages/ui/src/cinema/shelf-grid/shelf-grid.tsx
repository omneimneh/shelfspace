import type { ReactNode } from 'react';
import { Skeleton } from '../../layout/skeleton/skeleton.tsx';

const GRID =
  'grid gutter pt-9 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 min-[2300px]:grid-cols-12';

export type ShelfGridProps = {
  label: string;
  /** Dims the items while new ones are on their way. */
  busy?: boolean;
  /** `ShelfItem` elements. */
  children: ReactNode[];
};

/**
 * Shelves from wall to wall, for long lists. Every column count divides 24, so
 * a page of 24 items fills whole rows and never moves its neighbors sideways.
 */
export function ShelfGrid({ label, busy = false, children }: ShelfGridProps) {
  return (
    <ul
      aria-label={label}
      aria-busy={busy}
      className={`${GRID} transition-opacity [&>li]:pb-10 ${busy ? 'opacity-50' : ''}`}
    >
      {children}
    </ul>
  );
}

/** Holds the place of shelves that are still loading. */
export function ShelfGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={GRID}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="pb-10">
          <div className="border-b-4 border-edge px-3">
            <Skeleton className="aspect-2/3" />
          </div>
          <div className="px-3">
            <Skeleton className="mt-4 h-5 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
