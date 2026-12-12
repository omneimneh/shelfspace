import { expect, test } from 'vitest';
import { readImdbId, readTrailerId, readWebLink } from './links.ts';

test.each([
  ['tt0053125', 'tt0053125'],
  [' https://www.imdb.com/title/tt0053125/?ref_=fn ', 'tt0053125'],
  ['https://www.imdb.com/de/title/tt0053125/', 'tt0053125'],
  ['https://evil.example/title/tt0053125', null],
  ['nm0000026', null],
])('reads the IMDb id of %s', (text, id) => {
  expect(readImdbId(text)).toBe(id);
});

test.each([
  ['P0wNBe_dHVE', 'P0wNBe_dHVE'],
  ['https://www.youtube.com/watch?v=P0wNBe_dHVE&t=3', 'P0wNBe_dHVE'],
  ['https://www.youtube.com/watch?list=x&v=P0wNBe_dHVE', 'P0wNBe_dHVE'],
  ['https://youtu.be/P0wNBe_dHVE?si=x', 'P0wNBe_dHVE'],
  ['https://evil.example/watch?v=P0wNBe_dHVE', null],
  ['short', null],
])('reads the video id of %s', (text, id) => {
  expect(readTrailerId(text)).toBe(id);
});

test.each([
  ['https://commons.wikimedia.org/wiki/File:A.jpg', true],
  ['javascript:alert(1)', false],
  ['data:text/html,x', false],
  ['commons.wikimedia.org', false],
])('allows the link %s: %s', (text, allowed) => {
  expect(readWebLink(text) !== null).toBe(allowed);
});
