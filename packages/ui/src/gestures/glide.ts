/** How long a throw takes to fade, in milliseconds. A longer time glides further. */
const FADE = 325;
const MIN_FADE = 160;
const MAX_FADE = 400;
/** Only the last moments of a drag decide its speed. */
const SPEED_WINDOW = 80;
/** A hand that rests this long before letting go does not throw. */
const REST_TIME = 60;

export type Sample = { x: number; time: number };

/** The speed of the hand when it let go, in pixels per second. */
export function releaseSpeed(samples: Sample[], now: number) {
  const recent = samples.filter(({ time }) => now - time <= SPEED_WINDOW);
  const first = recent[0];
  const last = recent.at(-1);
  if (!first || !last || now - last.time > REST_TIME) return 0;
  const elapsed = last.time - first.time;
  return elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0;
}

export type Throw = {
  position: number;
  /** Pixels per second. */
  speed: number;
  /** Scroll positions where an item lines up with the start of the row. */
  stops: number[];
  max: number;
};

/**
 * Picks where a throw ends and how long it fades.
 * The fade is adjusted so the glide starts at exactly the speed of the hand.
 */
export function planGlide({ position, speed, stops, max }: Throw) {
  const ideal = position + (speed * FADE) / 1000;
  // Past an end there is nothing to line up with, so the glide bounces there.
  if (ideal <= 0 || ideal >= max) return { target: ideal, fade: FADE };

  const target = [...stops.filter((stop) => stop < max), max].reduce(
    (best, stop) =>
      Math.abs(stop - ideal) < Math.abs(best - ideal) ? stop : best,
  );
  const fade = speed === 0 ? 0 : ((target - position) / speed) * 1000;
  return { target, fade: Math.min(MAX_FADE, Math.max(MIN_FADE, fade)) };
}
