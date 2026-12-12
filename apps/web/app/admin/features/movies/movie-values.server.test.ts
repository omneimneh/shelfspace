import { expect, test } from 'vitest';
import { readMovie } from './movie-values.server.ts';

function makeForm(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

test('reads an almost empty draft', () => {
  const form = makeForm({ title: ' Charade ', year: '1963', genre: 'Comedy' });
  expect(readMovie(form, '')).toMatchObject({
    title: 'Charade',
    year: 1963,
    minutes: null,
    cast: [],
    poster: null,
  });
});

test('never turns a strange number into a real one', () => {
  const form = makeForm({ year: '19x9', minutes: '1.5' });
  expect(readMovie(form, '')).toMatchObject({ year: 0, minutes: 0 });
});

test('a poster needs a known license', () => {
  expect(() => readMovie(makeForm({ license: 'MINE' }), 'a.webp')).toThrow(
    'Pick the license of the poster.',
  );
  const poster = { license: 'CC0', file: 'Poster', source: 'https://a.test' };
  expect(readMovie(makeForm(poster), 'a.webp').poster).toEqual({
    ...poster,
    upload: 'a.webp',
    author: null,
  });
});
