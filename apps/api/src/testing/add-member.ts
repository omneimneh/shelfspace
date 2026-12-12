import type { TestApi } from './test-api.ts';

export const PASSWORD = 'a few random words';

/** Adds a confirmed member with a role, and signs in. */
export async function addMember(api: TestApi, name: string, roleId?: string) {
  const email = `${name.toLowerCase()}@example.com`;
  const send = (path: string, body: object) =>
    api.post(`/auth${path}`, body, { origin: api.siteUrl });
  await api.database.rateLimit.deleteMany();
  await send('/sign-up/email', { name, email, password: PASSWORD });
  const { id } = await api.database.user.update({
    where: { email },
    data: { emailVerified: true, ...(roleId ? { roleId } : {}) },
  });
  const response = await send('/sign-in/email', { email, password: PASSWORD });
  const cookie = response.headers.getSetCookie()[0]?.split(';')[0] ?? '';
  return { id, email, cookie };
}

export type TestMember = Awaited<ReturnType<typeof addMember>>;
