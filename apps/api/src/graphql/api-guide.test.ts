import { readFile } from 'node:fs/promises';
import { parse, validate } from 'graphql';
import { expect, test } from 'vitest';
import { schema } from './schema.ts';

const guide = await readFile(
  new URL('../../../../docs/api-guide.md', import.meta.url),
  'utf8',
);
const examples = [...guide.matchAll(/```graphql\n(.*?)```/gs)].map(
  ([, example = '']) => example,
);

test('the guide has examples', () => {
  expect(examples.length).toBeGreaterThan(5);
});

test.each(examples)('the guide shows a valid example: %s', (example) => {
  expect(validate(schema, parse(example))).toEqual([]);
});

test('the guide names only operations that exist', () => {
  const { Query, Mutation } = schema.getTypeMap();
  const known = [Query, Mutation].flatMap((type) =>
    type && 'getFields' in type ? Object.keys(type.getFields()) : [],
  );
  const table = guide.slice(
    guide.indexOf('| Permission |'),
    guide.indexOf('A new movie is a draft'),
  );
  const named = [...table.matchAll(/`([a-z]\w+)`/g)].map(([, name]) => name);
  expect(known).toEqual(expect.arrayContaining(named));
});
