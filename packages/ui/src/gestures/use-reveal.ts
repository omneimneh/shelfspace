import { type RefObject, useEffect } from 'react';
import { scrollBehavior } from './scroll-behavior.ts';

/** Scrolls the chosen item to the middle when it is cut off or out of view. */
export function useReveal(
  scroller: RefObject<HTMLElement | null>,
  index: number,
) {
  useEffect(() => {
    const row = scroller.current;
    const item = row?.children[index];
    if (!row || !item) return;
    const outer = row.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    if (inner.left >= outer.left && inner.right <= outer.right) return;
    const left = inner.left + inner.width / 2 - (outer.left + outer.width / 2);
    row.scrollBy({ left, behavior: scrollBehavior() });
  }, [scroller, index]);
}
