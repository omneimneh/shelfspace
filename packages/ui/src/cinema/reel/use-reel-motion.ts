import { inertia, spring } from 'motion';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { releaseSpeed, type Sample } from '../../gestures/glide.ts';
import { playFrames } from '../../gestures/play-frames.ts';
import { prefersReducedMotion } from '../../gestures/scroll-behavior.ts';
import { modulo, wheelDistance } from './place-card.ts';

/** A heavy wheel turns for a while. These are milliseconds. */
const THROW_FADE = 500;
const SPIN_FADE = 750;
/** The last part of a turn, in cards. There, the wheel rolls into its place. */
const LAST_PART = 0.5;
/** Cards per second. Anything slower just settles. */
const SLOWEST_THROW = 2;
const FASTEST_THROW = 30;
/** Pixels that tell a drag from a press. */
const DRAG_START = 6;

type ReelMotion = {
  count: number;
  /** The card in front. */
  active: number;
  onChange: (index: number) => void;
  /** Draws the wheel. `position` counts cards, and it can pass either end. */
  draw: (position: number, speed: number) => void;
  /** In pixels. */
  cardWidth: () => number;
};

/** Turns an endless wheel by hand, with a throw, or to a card. */
export function useReelMotion({
  count,
  active,
  onChange,
  draw,
  cardWidth,
}: ReelMotion) {
  const position = useRef(active);
  const stop = useRef<(() => void) | null>(null);
  const [isSpinning, setSpinning] = useState(false);

  useEffect(() => () => stop.current?.(), []);

  const show = (next: number, speed = 0) => {
    position.current = next;
    draw(next, speed);
  };

  const closest = () => modulo(Math.round(position.current), count);

  const play = (
    motion: ReturnType<typeof spring | typeof inertia>,
    onEnd: () => void,
    isOver = (_value: number) => false,
  ) => {
    let last = 0;
    stop.current?.();
    stop.current = playFrames({
      draw: (milliseconds) => {
        const { value, done: hasSettled } = motion.next(milliseconds);
        const done = hasSettled || isOver(value);
        const seconds = Math.max(milliseconds - last, 1) / 1000;
        last = milliseconds;
        show(value, hasSettled ? 0 : (value - position.current) / seconds);
        return done;
      },
      onEnd,
    });
  };

  /** Goes to a card by the shortest way. `velocity` is in cards per second. */
  const goTo = (index: number, velocity?: number) => {
    const from = Math.round(position.current);
    const target = from + wheelDistance(index, from, count);
    setSpinning(false);
    onChange(index);
    stop.current?.();
    if (prefersReducedMotion()) return show(target);
    play(
      spring({
        keyframes: [position.current, target],
        // A moving wheel rolls on softly. A resting one answers at once.
        ...(velocity === undefined
          ? { stiffness: 90, damping: 16 }
          : { stiffness: 36, damping: 12, velocity }),
        restDelta: 0.002,
        restSpeed: 0.01,
      }),
      () => show(target),
    );
  };

  const coastTo = (target: number, fade: number) => {
    setSpinning(true);
    const distance = target - position.current;
    play(
      inertia({
        keyframes: [position.current],
        velocity: (distance / fade) * 1000,
        timeConstant: fade,
        restDelta: 0.01,
        modifyTarget: () => target,
      }),
      // The winner is in front by now, so its title can show while it settles.
      () => goTo(closest(), ((target - position.current) / fade) * 1000),
      (value) => Math.abs(target - value) < LAST_PART,
    );
  };

  /** Spins to a random card. Every other card has the same chance. */
  const spin = () => {
    const step = 1 + Math.floor(Math.random() * (count - 1));
    const target = Math.round(position.current) + step;
    if (prefersReducedMotion()) goTo(modulo(target, count));
    else coastTo(target + count, SPIN_FADE);
  };

  const letGo = (speed: number) => {
    if (Math.abs(speed) < SLOWEST_THROW || prefersReducedMotion())
      return goTo(closest());
    const capped = Math.sign(speed) * Math.min(Math.abs(speed), FASTEST_THROW);
    const reach = (capped * THROW_FADE) / 1000;
    coastTo(Math.round(position.current + reach), THROW_FADE);
  };

  const grab = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const stage = event.currentTarget;
    const { pointerId, clientX: startX, timeStamp } = event;
    const origin = position.current;
    const unit = cardWidth() * 0.55;
    const samples: Sample[] = [{ x: startX, time: timeStamp }];
    const listeners = new AbortController();
    const listen = { signal: listeners.signal };
    let isDrag = false;

    const move = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      const distance = next.clientX - startX;
      if (!isDrag) {
        if (Math.abs(distance) < DRAG_START) return;
        isDrag = true;
        stop.current?.();
        stage.setPointerCapture(pointerId);
        stage.setAttribute('data-dragging', '');
      }
      samples.push({ x: next.clientX, time: next.timeStamp });
      if (samples.length > 40) samples.shift();
      show(origin - distance / unit);
    };
    const release = (last: globalThis.PointerEvent) => {
      if (last.pointerId !== pointerId) return;
      listeners.abort();
      if (!isDrag) return;
      stage.removeAttribute('data-dragging');
      // A drag never counts as a press on a card.
      stage.addEventListener('click', (click) => click.stopPropagation(), {
        capture: true,
        once: true,
        signal: AbortSignal.timeout(100),
      });
      const isThrow = last.type === 'pointerup';
      letGo(isThrow ? -releaseSpeed(samples, last.timeStamp) / unit : 0);
    };
    window.addEventListener('pointermove', move, listen);
    window.addEventListener('pointerup', release, listen);
    window.addEventListener('pointercancel', release, listen);
  };

  /** Puts a card in front at once, such as after a new order. */
  const jumpTo = (index: number) => {
    stop.current?.();
    setSpinning(false);
    show(index);
  };

  return { isSpinning, goTo, jumpTo, spin, grab };
}
