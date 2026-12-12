import { expect, test } from 'vitest';
import {
  describeRole,
  permissionGroups,
  readPermissions,
} from './permissions.ts';

const all = permissionGroups.flatMap(({ items }) =>
  items.map(({ permission }) => permission),
);

test('sums up what a role can do', () => {
  expect(describeRole([])).toBe('Keeps lists. Cannot open admin.');
  expect(describeRole(['PUBLISH_MOVIES', 'EDIT_MOVIES'])).toBe(
    'Edit movies, publish movies.',
  );
  expect(describeRole(all)).toBe('Can do everything.');
});

test('keeps only real permissions from a form', () => {
  expect(readPermissions(['MANAGE_ROLES', 'EVERYTHING'])).toEqual([
    'MANAGE_ROLES',
  ]);
});
