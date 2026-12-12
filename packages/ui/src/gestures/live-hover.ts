/** Waiting this long without a scroll means the row has stopped. */
const STOPPED_AFTER = 150;

/**
 * Keeps hover styles on the item under a still mouse while the row moves.
 * Browsers update `:hover` only after a scroll ends, so the `hovered` style
 * variant reads `data-hovered` instead while the row has `data-moving`.
 */
export function createLiveHover() {
  let mouse: { x: number; y: number } | null = null;
  let marked: Element | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const mark = (item: Element | null) => {
    if (item === marked) return;
    marked?.removeAttribute('data-hovered');
    item?.setAttribute('data-hovered', '');
    marked = item;
  };

  return {
    /** Pass `null` when the mouse leaves the row. */
    track: (position: { x: number; y: number } | null) => {
      mouse = position;
    },
    update: (row: HTMLElement) => {
      if (!mouse) return;
      row.setAttribute('data-moving', '');
      const below = document.elementFromPoint(mouse.x, mouse.y);
      mark([...row.children].find((item) => item.contains(below)) ?? null);
      clearTimeout(timer);
      timer = setTimeout(() => {
        row.removeAttribute('data-moving');
        mark(null);
      }, STOPPED_AFTER);
    },
  };
}
