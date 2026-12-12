import { expect, test } from 'vitest';
import { type Field, readForm } from './account-form.ts';

function read(facts: Record<string, string>, fields: Field[]) {
  const body = new FormData();
  for (const [name, value] of Object.entries(facts)) body.append(name, value);
  const request = new Request('http://site.test', { method: 'POST', body });
  return readForm(request, fields);
}

test('trims names and emails, and never changes a password', async () => {
  const { values, problems } = await read(
    {
      name: ' Ada ',
      email: ' ada@example.com ',
      newPassword: ' twelve chars ',
    },
    ['name', 'email', 'newPassword'],
  );
  expect(problems).toBeUndefined();
  expect(values).toEqual({
    name: 'Ada',
    email: 'ada@example.com',
    newPassword: ' twelve chars ',
  });
});

test('explains every field that needs a change', async () => {
  const { problems } = await read({ email: 'ada', newPassword: 'short' }, [
    'name',
    'email',
    'newPassword',
  ]);
  expect(Object.keys(problems ?? {})).toEqual(['name', 'email', 'newPassword']);
});

test('ignores fields that the form does not have', async () => {
  const { values } = await read({ email: 'a@b.co', roleId: 'admin' }, [
    'email',
  ]);
  expect(values).toEqual({ email: 'a@b.co' });
});
