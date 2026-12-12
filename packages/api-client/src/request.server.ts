import type { TadaDocumentNode } from 'gql.tada';
import { print } from 'graphql';
import { data } from 'react-router';

const LONGEST_WAIT = 10_000;

/** A refusal that the visitor can fix. Its message is safe to show. */
export class FixableError extends Error {}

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

type Answer<Result> = {
  data?: Result;
  errors?: { message: string; extensions?: { code?: string } }[];
};

/**
 * Asks the API a typed question. Pass the session cookie to ask as a member.
 *
 * Without the right permission, it throws a response with status 401 or 403.
 * For wrong input, it throws a {@link FixableError}.
 */
export async function request<Result, Variables>(
  query: TadaDocumentNode<Result, Variables>,
  variables: Variables,
  cookie?: string,
): Promise<Result> {
  const init = {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify({ query: print(query), variables }),
  };
  const answer = await call(apiUrl(), init, async (response) => {
    const answer: Answer<Result> = await response.json();
    const [error] = answer.errors ?? [];
    if (!error && !answer.data) throw new Error('The answer is empty.');
    if (error && !refusals.has(error.extensions?.code ?? ''))
      throw new Error(error.message);
    return answer;
  });
  const [error] = answer.errors ?? [];
  if (error) {
    const status = refusals.get(error.extensions?.code ?? '');
    if (status === 400) throw new FixableError(error.message);
    throw data(error.message, { status: status ?? 503 });
  }
  return answer.data as Result;
}

/** The refusals that the API explains, and their HTTP status. */
const refusals = new Map([
  ['BAD_USER_INPUT', 400],
  ['UNAUTHENTICATED', 401],
  ['FORBIDDEN', 403],
]);

/** Calls a sign-in route of the API, next to its GraphQL endpoint. */
export function requestAuth(path: string, init: RequestInit) {
  return call(new URL(`/auth${path}`, apiUrl()), init, async (response) => {
    if (response.status >= 500)
      throw new Error(`Sign-in answered ${response.status}.`);
    return response;
  });
}
