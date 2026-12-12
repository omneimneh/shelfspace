import { expect, test } from 'vitest';
import { hueOf, orderReel } from './reel-order.ts';

test('places colors on the color wheel, with grays last', () => {
  expect(hueOf('#ff0000')).toBe(0);
  expect(hueOf('#00ff00')).toBe(120);
  expect(hueOf('#0000ff')).toBe(240);
  expect(hueOf('#ff00ff')).toBe(300);
  expect(hueOf('#808080')).toBeGreaterThan(360);
});

test('orders the reel without changing the original', () => {
  const movies = [
    { title: 'B', year: 1960, genre: 'Western', glow: '#0000ff' },
    { title: 'A', year: 1960, genre: 'Drama', glow: '#00ff00' },
    { title: 'C', year: 1940, genre: 'Western', glow: '#ff0000' },
  ];
  const titles = (order: 'Year' | 'Color' | 'Genre') =>
    orderReel(movies, order)
      .map(({ title }) => title)
      .join('');
  expect(titles('Year')).toBe('CAB');
  expect(titles('Color')).toBe('CAB');
  expect(titles('Genre')).toBe('ACB');
  expect(movies[0]?.title).toBe('B');
});
