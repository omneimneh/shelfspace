import type { ReactNode } from 'react';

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
      className={`grid grid-cols-2 gutter pt-9 transition-opacity min-[2300px]:grid-cols-12 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 [&>li]:pb-10 ${busy ? 'opacity-50' : ''}`}
    >
      {children}
    </ul>
  );
}
