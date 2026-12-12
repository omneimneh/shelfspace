/** The first and last number. Both are part of the range. */
export type Range = [number, number];
export type RangePart = 'start' | 'end' | 'both';

/** Moves one end, or the whole range, and keeps it between the limits. */
export function shiftRange(
  [start, end]: Range,
  part: RangePart,
  by: number,
  [min, max]: Range,
): Range {
  const clamp = (value: number, low: number, high: number) =>
    Math.min(Math.max(value, low), high);
  if (part === 'start') return [clamp(start + by, min, end), end];
  if (part === 'end') return [start, clamp(end + by, start, max)];
  const length = end - start;
  const next = clamp(start + by, min, max - length);
  return [next, next + length];
}

/** How far a key moves a slider, or `undefined` for other keys. */
export function stepForKey(key: string) {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowUp: 1,
    ArrowLeft: -1,
    ArrowDown: -1,
    PageUp: 10,
    PageDown: -10,
    Home: Number.NEGATIVE_INFINITY,
    End: Number.POSITIVE_INFINITY,
  };
  return steps[key];
}
