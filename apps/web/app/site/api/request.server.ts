import type { TadaDocumentNode } from 'gql.tada';
import { print } from 'graphql';
import { data } from 'react-router';

const LONGEST_WAIT = 10_000;

/** Asks the API. When it cannot answer, the visitor gets a page with status 503. */
export async function request<Result, Variables>(
  query: TadaDocumentNode<Result, Variables>,
  ...[variables]: Variables extends Record<string, never>
    ? []
    : [variables: Variables]
): Promise<Result> {
  const url = process.env.API_URL;
  if (!url) throw new Error('Set API_URL. See .env.example.');
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: print(query), variables }),
      signal: AbortSignal.timeout(LONGEST_WAIT),
    });
    const answer: { data?: Result; errors?: { message: string }[] } =
      await response.json();
    if (answer.errors?.length || !answer.data)
      throw new Error(answer.errors?.[0]?.message ?? 'The answer is empty.');
    return answer.data;
  } catch (error) {
    console.error('The API did not answer:', error);
    throw data(null, { status: 503 });
  }
}
