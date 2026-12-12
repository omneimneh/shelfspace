import { expect, test } from 'vitest';
import { areasFor } from './areas.ts';

test('shows only the areas that a role can open', () => {
  const names = (...permissions: Parameters<typeof areasFor>[0]) =>
    areasFor(permissions).map(({ name }) => name);
  expect(names()).toEqual([]);
  expect(names('DELETE_MOVIES')).toEqual(['Movies']);
  expect(names('EDIT_MOVIES')).toEqual(['Movies', 'Import']);
  expect(names('SEE_MEMBERS')).toEqual(['Members']);
  expect(names('SEE_MEMBERS', 'MANAGE_ROLES')).toEqual(['Members', 'Roles']);
});
