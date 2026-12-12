import { expect, test } from 'vitest';
import { hashPassword, verifyPassword } from './password.ts';

test('accepts only the right password', async () => {
  const hash = await hashPassword('a few random words');
  expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  expect(await verifyPassword({ hash, password: 'a few random words' })).toBe(
    true,
  );
  expect(await verifyPassword({ hash, password: 'a few random word' })).toBe(
    false,
  );
});

test('gives the same password a new hash each time', async () => {
  expect(await hashPassword('the same words')).not.toBe(
    await hashPassword('the same words'),
  );
});

test('reads a hash from another Argon2 tool', async () => {
  // From the test vectors of the reference implementation, with 64 MiB.
  const hash =
    '$argon2id$v=19$m=65536,t=2,p=1$c29tZXNhbHQ$CTFhFdXPJO1aFaMaO6Mm5c8y7cJHAph8ArZWb2GRPPc';
  expect(await verifyPassword({ hash, password: 'password' })).toBe(true);
});

test('refuses a damaged hash', async () => {
  expect(await verifyPassword({ hash: 'plain text', password: 'x' })).toBe(
    false,
  );
});
