import { type RefObject, useEffect, useState } from 'react';

/** Tells whether a sideways scroller has more to show at each end. */
export function useOverflow(
  scroller: RefObject<HTMLElement | null>,
  contentKey: string,
) {
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  // biome-ignore lint/correctness/useExhaustiveDependencies: new content changes the width without a resize.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;

    const measure = () => {
      const left = element.scrollLeft;
      const atStart = left < 4;
      const atEnd = left + element.clientWidth > element.scrollWidth - 4;
      setEdges((old) =>
        old.atStart === atStart && old.atEnd === atEnd
          ? old
          : { atStart, atEnd },
      );
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    element.addEventListener('scroll', measure, { passive: true });
    return () => {
      resize.disconnect();
      element.removeEventListener('scroll', measure);
    };
  }, [scroller, contentKey]);

  return edges;
}
