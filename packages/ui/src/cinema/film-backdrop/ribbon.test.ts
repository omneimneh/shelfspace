import { expect, test } from 'vitest';
import { drawRibbon, FLOATS_PER_VERTEX, strips, VERTICES } from './ribbon.ts';

test.each(strips)('draws a whole strip of even width %#', (strip) => {
  const out = new Float32Array(VERTICES * FLOATS_PER_VERTEX);
  for (const time of [0, 60, 3600]) {
    drawRibbon(strip, time, 1, out);
    expect(out.every(Number.isFinite)).toBe(true);
    for (let i = 0; i < out.length; i += FLOATS_PER_VERTEX * 2) {
      const [x = 0, y = 0, z = 0] = out.subarray(i, i + 3);
      const [u = 0, v = 0, w = 0] = out.subarray(
        i + FLOATS_PER_VERTEX,
        i + FLOATS_PER_VERTEX + 3,
      );
      expect(Math.hypot(u - x, v - y, w - z)).toBeCloseTo(strip.width, 3);
    }
  }
});
