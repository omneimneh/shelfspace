import { expect, test } from 'vitest';
import { readChoices, writeChoices } from './cookie-choices.ts';

test.each([
  null,
  '',
  'cookie_choices=none',
  'cookie_choices=yes',
  'other=trailers',
])('blocks trailers without a clear yes: %s', (header) => {
  expect(readChoices(header)).toEqual({ trailers: false });
});

test('remembers a yes between other cookies', () => {
  const header = `a=1; ${writeChoices({ trailers: true }, true).split(';')[0]}; b=2`;
  expect(readChoices(header)).toEqual({ trailers: true });
});

test('uses a secure cookie on a secure page', () => {
  expect(writeChoices({ trailers: false }, true)).toContain('; Secure');
  expect(writeChoices({ trailers: false }, false)).not.toContain('Secure');
});
