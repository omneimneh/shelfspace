import { vi } from 'vitest';

type Call = { name: string; variables: Record<string, unknown> };

/** Answers each named query with fixed data, and records what was asked. */
export function stubApi(
  answers: Record<string, (variables: Call['variables']) => unknown>,
) {
  const calls: Call[] = [];
  vi.stubEnv('API_URL', 'http://api.test/graphql');
  vi.stubGlobal('fetch', async (_url: string, { body }: { body: string }) => {
    const { query, variables = {} } = JSON.parse(body);
    const name = /query (\w+)/.exec(query)?.[1] ?? '';
    calls.push({ name, variables });
    const answer = answers[name];
    if (!answer) throw new Error(`No answer for ${name}`);
    return Response.json({ data: answer(variables) });
  });
  return calls;
}
