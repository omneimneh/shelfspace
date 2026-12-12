import type { ReactNode } from 'react';

export type ShelfGridProps = {
  label: string;
  /** Dims the items while new ones are on their way. */
  busy?: boolean;
  /** `ShelfItem` elements. */
  children: ReactNode[];
};

/** Shelves from wall to wall, for long lists. */
export function ShelfGrid({ label, busy = false, children }: ShelfGridProps) {
  return (
    <ul
      aria-label={label}
      aria-busy={busy}
      className={`grid grid-cols-2 gutter pt-9 transition-opacity sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))] [&>li]:pb-10 ${busy ? 'opacity-50' : ''}`}
    >
      {children}
    </ul>
  );
}
