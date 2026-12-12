type Vector = [x: number, y: number, z: number];

export type Strip = {
  width: number;
  /** How fast the film runs, in frames per second. */
  speed: number;
  /** The path of the strip, from 0 to 1. */
  at: (part: number, time: number) => Vector;
  /** How far the strip turns around its path, in radians. */
  roll: (part: number, time: number) => number;
};

const { sin, cos, hypot } = Math;

/** The strips from front to back. Slow waves keep them moving. */
export const strips: Strip[] = [
  {
    width: 2.35,
    speed: 0.13,
    at: (a, t) => [
      18 * a - 9,
      1.5 + 0.95 * sin(6.4 * a + 3.4 + 0.07 * t) + 0.5 * a,
      1.7 * sin(5.2 * a - 1.1 + 0.05 * t) - 1,
    ],
    roll: (a, t) => 0.12 + 0.62 * sin(6.2 * a + 0.2 + 0.06 * t),
  },
  {
    width: 1.7,
    speed: -0.1,
    at: (a, t) => [
      9 - 17 * a,
      0.2 + 2.6 * sin(4.6 * a + 0.6 + 0.05 * t),
      1.2 * sin(4.4 * a + 0.05 * t) - 3.6,
    ],
    roll: (a, t) => 0.9 * sin(4.2 * a + 0.3 + 0.05 * t) - 0.35,
  },
  {
    width: 1.4,
    speed: 0.07,
    at: (a, t) => [
      17 * a - 6,
      4.4 - 6.4 * a + 1.1 * sin(6.5 * a + 0.06 * t),
      1.2 * cos(4 * a + 0.04 * t) - 5.2,
    ],
    roll: (a, t) => 0.9 * sin(6 * a + 2 + 0.05 * t),
  },
];

/** One long strip that sways slowly, for a page that has its own picture. */
export const quietStrip: Strip = {
  width: 1.9,
  speed: 0.035,
  at: (a, t) => [
    18 * a - 9,
    0.75 + 1.25 * sin(4.8 * a + 0.9 + 0.03 * t) + 0.5 * a,
    1.1 * sin(4.6 * a - 0.9 + 0.025 * t) - 0.7,
  ],
  roll: (a, t) => 0.1 + 0.55 * sin(5.4 * a + 1.2 + 0.03 * t),
};

const STEPS = 260;
/** Position, normal, and place on the film, for two edges per step. */
export const FLOATS_PER_VERTEX = 8;
export const VERTICES = (STEPS + 1) * 2;

const between = (a: Vector, b: Vector): Vector => [
  b[0] - a[0],
  b[1] - a[1],
  b[2] - a[2],
];

/** Writes one strip into `out` as a triangle strip. */
export function drawRibbon(
  { width, at, roll }: Strip,
  time: number,
  stretch: number,
  out: Float32Array,
) {
  const point = (step: number): Vector => {
    const [x, y, z] = at(step / STEPS, time);
    return [x * stretch, y, z];
  };
  let before = point(-1);
  let here = point(0);
  let length = 0;
  let index = 0;
  for (let step = 0; step <= STEPS; step++) {
    const after = point(step + 1);
    const [dx, dy, dz] = between(before, after);
    const size = hypot(dx, dy, dz);
    const forward: Vector = [dx / size, dy / size, dz / size];
    if (step > 0) length += hypot(...between(before, here));

    const flat = hypot(forward[0], forward[1]) || 1;
    const up: Vector = [-forward[1] / flat, forward[0] / flat, 0];
    const facing: Vector = [
      forward[1] * up[2] - forward[2] * up[1],
      forward[2] * up[0] - forward[0] * up[2],
      forward[0] * up[1] - forward[1] * up[0],
    ];
    const angle = roll(step / STEPS, time);
    const c = cos(angle);
    const s = sin(angle);
    for (const side of [-0.5, 0.5]) {
      const reach = side * width;
      out.set(
        [
          here[0] + (up[0] * c + facing[0] * s) * reach,
          here[1] + (up[1] * c + facing[1] * s) * reach,
          here[2] + (up[2] * c + facing[2] * s) * reach,
          facing[0] * c - up[0] * s,
          facing[1] * c - up[1] * s,
          facing[2] * c - up[2] * s,
          length / width,
          side,
        ],
        index,
      );
      index += FLOATS_PER_VERTEX;
    }
    before = here;
    here = after;
  }
}
