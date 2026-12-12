import type { TadaDocumentNode } from 'gql.tada';
import { print } from 'graphql';
import { data } from 'react-router';

const LONGEST_WAIT = 10_000;

function apiUrl() {
  const url = process.env.API_URL;
  if (!url) throw new Error('Set API_URL. See .env.example.');
  return url;
}

/** Every call waits a limited time. A silent API gives a page with status 503. */
async function call<Answer>(
  url: string | URL,
  init: RequestInit,
  read: (response: Response) => Promise<Answer>,
): Promise<Answer> {
  try {
    const signal = AbortSignal.timeout(LONGEST_WAIT);
    return await read(await fetch(url, { ...init, signal }));
  } catch (error) {
    console.error('The API did not answer:', error);
    throw data(null, { status: 503 });
  }
}

/** Asks the API a typed question. Pass the session cookie to ask as a member. */
export function request<Result, Variables>(
  query: TadaDocumentNode<Result, Variables>,
  ...[variables, cookie]: Variables extends Record<string, never>
    ? [variables?: undefined, cookie?: string]
    : [variables: Variables, cookie?: string]
): Promise<Result> {
  const init = {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify({ query: print(query), variables }),
  };
  return call(apiUrl(), init, async (response) => {
    const answer: { data?: Result; errors?: { message: string }[] } =
      await response.json();
    if (answer.errors?.length || !answer.data)
      throw new Error(answer.errors?.[0]?.message ?? 'The answer is empty.');
    return answer.data;
  });
}

/** Calls a sign-in route of the API, next to its GraphQL endpoint. */
export function requestAuth(path: string, init: RequestInit) {
  return call(new URL(`/auth${path}`, apiUrl()), init, async (response) => {
    if (response.status >= 500)
      throw new Error(`Sign-in answered ${response.status}.`);
    return response;
  });
}
