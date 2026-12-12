import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { remember } from './remember.ts';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const counter = () => {
  let calls = 0;
  return vi.fn(async () => ++calls);
};

test('visitors who come together share one load', async () => {
  const load = counter();
  const get = remember(load, 1000);
  expect(await Promise.all([get(), get(), get()])).toEqual([1, 1, 1]);
  expect(await get()).toBe(1);
  expect(load).toHaveBeenCalledTimes(1);
});

test('an old answer is sent once, while a new one loads', async () => {
  const get = remember(counter(), 1000);
  await get();
  vi.advanceTimersByTime(1001);
  expect(await get()).toBe(1);
  await vi.advanceTimersByTimeAsync(0);
  expect(await get()).toBe(2);
});

test('keeps the last answer when a new load fails', async () => {
  const load = vi
    .fn<() => Promise<string>>()
    .mockResolvedValueOnce('good')
    .mockRejectedValueOnce(new Error('down'))
    .mockResolvedValueOnce('better');
  const get = remember(load, 1000);
  await get();
  vi.advanceTimersByTime(1001);
  expect(await get()).toBe('good');
  await vi.advanceTimersByTimeAsync(0);
  expect(await get()).toBe('good');
  await vi.advanceTimersByTimeAsync(0);
  expect(await get()).toBe('better');
});

test('a first failure is not kept', async () => {
  const load = vi
    .fn<() => Promise<string>>()
    .mockRejectedValueOnce(new Error('down'))
    .mockResolvedValueOnce('good');
  const get = remember(load, 1000);
  await expect(get()).rejects.toThrow('down');
  expect(await get()).toBe('good');
});
