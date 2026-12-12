import { inertia } from 'motion';
import {
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
  type UIEvent,
  useState,
} from 'react';
import { planGlide, releaseSpeed, type Sample } from './glide.ts';
import { createLiveHover } from './live-hover.ts';
import { playFrames } from './play-frames.ts';
import { prefersReducedMotion } from './scroll-behavior.ts';

/** A shorter move still counts as a click. */
const CLICK_SLOP = 5;
/** How much of a pull past an end shows. */
const STRETCH = 0.35;
/** Stiff and fully damped, so an end gives once and does not wobble. */
const END_SPRING = { bounceStiffness: 420, bounceDamping: 41 };

/**
 * Lets people drag a sideways scroller with a mouse and throw it.
 * Touch and pen already scroll on their own, so they are left to the browser.
 * Spread the result on the scrolling element, and clip its parent sideways,
 * because the row moves a little past its ends.
 */
export function useDragScroll() {
  const [handlers] = useState(createDragScroll);
  return handlers;
}

function createDragScroll() {
  const hover = createLiveHover();
  let dragged = false;
  let overshoot = 0;
  let stopGlide: (() => void) | null = null;

  const moveTo = (row: HTMLElement, position: number) => {
    const inside = Math.min(Math.max(position, 0), maxScroll(row));
    row.scrollLeft = inside;
    overshoot = position - inside;
    row.style.transform = overshoot ? `translateX(${-overshoot}px)` : '';
  };

  const rest = (row: HTMLElement) => {
    moveTo(row, row.scrollLeft);
    row.style.scrollSnapType = '';
  };

  const glide = (row: HTMLElement, speed: number) => {
    const max = maxScroll(row);
    const position = row.scrollLeft + overshoot;
    const { target, fade } = planGlide({
      position,
      speed,
      stops: itemStops(row),
      max,
    });
    const motion = inertia({
      keyframes: [position],
      velocity: speed,
      timeConstant: fade,
      modifyTarget: () => target,
      min: 0,
      max,
      ...END_SPRING,
    });

    const stop = playFrames({
      draw: (milliseconds) => {
        const { value, done } = motion.next(milliseconds);
        moveTo(row, value);
        return done || !row.isConnected;
      },
      onEnd: () => {
        stopGlide = null;
        rest(row);
      },
      // A new grab picks the row up where it is.
      ignore: (event) =>
        event.type === 'pointerdown' && row.contains(event.target as Node),
    });
    stopGlide = () => {
      stop();
      stopGlide = null;
    };
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const row = event.currentTarget;
    const caught = stopGlide !== null;
    stopGlide?.();
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      if (caught) rest(row);
      return;
    }
    if (maxScroll(row) <= 0) return;

    // Catching a moving row is not a click on the item below.
    dragged = caught;
    const startX = event.clientX;
    const startPosition = row.scrollLeft + overshoot / STRETCH;
    const samples: Sample[] = [{ x: -startX, time: event.timeStamp }];
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    const move = (next: globalThis.PointerEvent) => {
      hover.track({ x: next.clientX, y: next.clientY });
      if (!dragged && Math.abs(next.clientX - startX) < CLICK_SLOP) return;
      dragged = true;
      row.style.scrollSnapType = 'none';
      row.setAttribute('data-dragging', '');
      samples.push({ x: -next.clientX, time: next.timeStamp });
      if (samples.length > 40) samples.shift();

      const position = startPosition + startX - next.clientX;
      const inside = Math.min(Math.max(position, 0), maxScroll(row));
      moveTo(row, inside + (position - inside) * STRETCH);
    };

    const end = (last: globalThis.PointerEvent) => {
      listeners.abort();
      row.removeAttribute('data-dragging');
      if (!dragged) return;
      if (prefersReducedMotion()) rest(row);
      else glide(row, releaseSpeed(samples, last.timeStamp));
      // The click that ends a drag comes first, and must not open a link.
      setTimeout(() => {
        dragged = false;
      });
    };

    window.addEventListener('pointermove', move, options);
    window.addEventListener('pointerup', end, options);
    window.addEventListener('pointercancel', end, options);
  };

  return {
    onPointerDown,
    onPointerMove: (event: PointerEvent) =>
      hover.track(
        event.pointerType === 'mouse'
          ? { x: event.clientX, y: event.clientY }
          : null,
      ),
    onPointerLeave: () => hover.track(null),
    onScroll: (event: UIEvent<HTMLElement>) =>
      hover.update(event.currentTarget),
    onClickCapture: (event: MouseEvent) => {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
    },
    // Browsers drag links and images by default.
    onDragStart: (event: DragEvent) => event.preventDefault(),
  };
}

function maxScroll(row: HTMLElement) {
  return row.scrollWidth - row.clientWidth;
}

function itemStops(row: HTMLElement) {
  const items = [...row.children];
  const start = items[0]?.getBoundingClientRect().left ?? 0;
  return items.map((item) => item.getBoundingClientRect().left - start);
}
