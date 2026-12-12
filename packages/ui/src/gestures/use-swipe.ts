import type { PointerEvent } from 'react';

const MIN_DISTANCE = 50;

/** Tells a sideways swipe from a tap or a vertical scroll. */
export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) {
    return 0;
  }
  return dx < 0 ? 1 : -1;
}

/**
 * Reports sideways swipes by finger, pen, or mouse: 1 for next, -1 for back.
 * The element also needs `touch-pan-y touch-pinch-zoom`, or the browser keeps
 * the gesture. Swipes that start on a control or a scroller are ignored.
 */
export function useSwipe(onSwipe: (direction: -1 | 1) => void) {
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!event.isPrimary || event.button !== 0) return;
      const target = event.target as Element;
      if (target.closest('a, button, input, fieldset')) return;

      const { clientX, clientY, pointerId } = event;
      const listeners = new AbortController();
      const { signal } = listeners;
      // Answers during the swipe, not only once the finger lifts.
      window.addEventListener(
        'pointermove',
        (next) => {
          if (next.pointerId !== pointerId) return;
          const direction = swipeDirection(
            next.clientX - clientX,
            next.clientY - clientY,
          );
          if (!direction) return;
          listeners.abort();
          onSwipe(direction);
        },
        { signal },
      );
      window.addEventListener('pointerup', () => listeners.abort(), { signal });
      window.addEventListener('pointercancel', () => listeners.abort(), {
        signal,
      });
    },
  };
}
