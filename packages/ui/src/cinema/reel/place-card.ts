/** Cards further away than this are hidden. */
const REACH = 11;

/** The shortest way around the wheel, from one place to another. */
export function wheelDistance(to: number, from: number, count: number) {
  const ahead = modulo(to - from, count);
  return ahead > count / 2 ? ahead - count : ahead;
}

export function modulo(value: number, count: number) {
  return ((value % count) + count) % count;
}

/**
 * Where a card stands on the wheel.
 * @param distance Cards between this one and the front. Fractions are fine.
 * @param speed Cards per second. A fast wheel leans into the turn.
 */
export function placeCard(distance: number, speed = 0) {
  const steps = Math.abs(distance);
  const side = Math.sign(distance);
  const near = Math.min(steps, 1);
  const far = Math.max(steps - 1, 0);
  const x = -50 + side * (near * 82 + far * 40);
  const z = -near * 195 - far * 45;
  const turn = -side * near * 50;
  const lean = clamp(speed * 0.35, -4.5, 4.5) * (1 - near * 0.6);
  const blur = Math.round(clamp((steps - 1.6) * 1.1, 0, 5));
  return {
    transform: `translate3d(${round(x)}%, 0, ${round(z)}px) rotateY(${round(turn)}deg) rotateZ(${round(lean)}deg)`,
    zIndex: 50 - Math.round(steps * 2),
    visibility: steps < REACH ? ('visible' as const) : ('hidden' as const),
    '--blur': `${blur}px`,
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Short numbers also read the same on the server and in the browser.
const round = (value: number) => Math.round(value * 100) / 100 || 0;
