import { expect, test } from 'vitest';
import { readCast, readLines, writeCast } from './lines.ts';
import { describeGaps, readStatus } from './statuses.ts';

test('reads one name from each line', () => {
  expect(readLines(' Ada \r\n\r\nRobert Downey, Jr.\n')).toEqual([
    'Ada',
    'Robert Downey, Jr.',
  ]);
});

test('keeps the cast the same after a round trip', () => {
  const text = 'Cary Grant as Roger as himself\nEva Marie Saint';
  expect(readCast(text)).toEqual([
    { name: 'Cary Grant', role: 'Roger as himself' },
    { name: 'Eva Marie Saint' },
  ]);
  expect(writeCast(readCast(text))).toBe(text);
});

test('says what a draft needs', () => {
  expect(describeGaps([])).toBe('Ready to publish');
  expect(describeGaps(['SYNOPSIS', 'POSTER'])).toBe(
    'Needs a synopsis and a poster',
  );
});

test('shows every movie for an unknown status', () => {
  expect(readStatus('Drafts').status).toBe('DRAFT');
  expect(readStatus('Secret').status).toBeNull();
});
