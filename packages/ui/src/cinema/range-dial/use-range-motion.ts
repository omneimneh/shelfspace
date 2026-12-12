import { inertia } from 'motion';
import {
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';
import { planGlide, releaseSpeed, type Sample } from '../../gestures/glide.ts';
import { playFrames } from '../../gestures/play-frames.ts';
import { prefersReducedMotion } from '../../gestures/scroll-behavior.ts';
import { type Range, type RangePart, shiftRange } from './range.ts';

type RangeMotion = {
  strip: RefObject<HTMLElement | null>;
  limits: Range;
  value: Range;
  onChange: (value: Range) => void;
};

/**
 * Moves a range by hand, with a throw at the end, or travels to a new value.
 * `shown` holds fractions on the way. `onChange` only gets whole numbers.
 */
export function useRangeMotion({
  strip,
  limits,
  value,
  onChange,
}: RangeMotion) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  const stop = useRef<(() => void) | null>(null);
  const [start, end] = value;

  const show = (next: Range) => {
    current.current = next;
    setShown(next);
  };

  const travelTo = (target: Range) => {
    stop.current?.();
    stop.current = travel(current.current, target, show);
  };

  const settle = () => {
    const [from, to] = current.current;
    const target: Range = [Math.round(from), Math.round(to)];
    travelTo(target);
    if (target[0] !== start || target[1] !== end) onChange(target);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: travels only when the value changes, not on every render.
  useEffect(() => travelTo([start, end]), [start, end]);
  useEffect(() => () => stop.current?.(), []);

  const throwFrom = (origin: Range, speed: number, unit: number) => {
    const [min, max] = limits;
    const lastStart = max - (origin[1] - origin[0]);
    const { target, fade } = planGlide({
      position: (origin[0] - min) * unit,
      speed,
      stops: Array.from({ length: lastStart - min + 1 }, (_, i) => i * unit),
      max: (lastStart - min) * unit,
    });
    const motion = inertia({
      keyframes: [(origin[0] - min) * unit],
      velocity: speed,
      timeConstant: fade,
      modifyTarget: () => target,
    });
    stop.current = playFrames({
      draw: (milliseconds) => {
        const next = motion.next(milliseconds);
        const by = next.value / unit + min - origin[0];
        show(shiftRange(origin, 'both', by, limits));
        return next.done;
      },
      onEnd: settle,
      // A new grab on the strip picks the range up where it is.
      ignore: (event) =>
        event.type === 'pointerdown' &&
        Boolean(strip.current?.contains(event.target as Node)),
    });
  };

  const grab = (part: RangePart) => (event: PointerEvent<HTMLElement>) => {
    const width = strip.current?.getBoundingClientRect().width ?? 0;
    if (event.button !== 0 || !event.isPrimary || width === 0) return;
    stop.current?.();

    const handle = event.currentTarget;
    const unit = width / (limits[1] - limits[0] + 1);
    const origin = current.current;
    const startX = event.clientX;
    const samples: Sample[] = [{ x: startX, time: event.timeStamp }];
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    const move = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      samples.push({ x: next.clientX, time: next.timeStamp });
      if (samples.length > 40) samples.shift();
      const by = (next.clientX - startX) / unit;
      show(shiftRange(origin, part, by, limits));
    };
    const release = (last: globalThis.PointerEvent) => {
      if (last.pointerId !== event.pointerId) return;
      listeners.abort();
      handle.removeAttribute('data-dragging');
      const speed = releaseSpeed(samples, last.timeStamp);
      const isThrow = part === 'both' && last.type === 'pointerup' && speed;
      if (isThrow && !prefersReducedMotion())
        throwFrom(current.current, speed, unit);
      else settle();
    };

    handle.setPointerCapture(event.pointerId);
    handle.setAttribute('data-dragging', '');
    handle.addEventListener('pointermove', move, options);
    handle.addEventListener('pointerup', release, options);
    handle.addEventListener('pointercancel', release, options);
  };

  return { shown, grab };
}

/** Speeds up, rushes past, and slows down. */
function travel(from: Range, to: Range, show: (range: Range) => void) {
  const distance = Math.max(
    Math.abs(to[0] - from[0]),
    Math.abs(to[1] - from[1]),
  );
  if (distance === 0) return null;
  if (prefersReducedMotion()) {
    show(to);
    return null;
  }
  const duration = Math.min(1500, 180 + distance * 22);
  return playFrames({
    draw: (milliseconds) => {
      const progress = Math.min(1, milliseconds / duration);
      const eased =
        progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
      show([
        from[0] + (to[0] - from[0]) * eased,
        from[1] + (to[1] - from[1]) * eased,
      ]);
      return progress === 1;
    },
    onEnd: () => show(to),
  });
}
